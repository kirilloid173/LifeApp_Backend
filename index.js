// import cors from 'cors'; DEV
// import https from 'https' DEV
// import fs from 'fs'; DEV
import express from 'express';
import cookieParser from 'cookie-parser';
import connectionToDB from './connectionToDB.js';
import http from 'http';
import { validateDate } from './validateLoginData.js';
import { validateNewUser } from './createNewUser.js';
import { checkCorrectToken } from './checkCorrectToken.js';
import { checkLoginForm } from './checkLoginForm.js';
import { searchUser } from './searchUser.js';
import { checkExistChat } from './checkExistChat.js';
import { WebSocketServer } from 'ws';
import { getChatId } from './getChatId.js';
import { connectedUsersMap } from './store/connectedUsers.js';
import { checkWebSocketConnection } from './checkWebSocketConnection.js';
import {
    loginRegLimiter,
    commonLimiter,
    messageLimiter,
} from './store/rate-limit.js';
import { getActiveChats } from './getActiveChats.js';

const app = express();

app.use(cookieParser());

app.use(express.json());

// const options = {
//     key: fs.readFileSync('./cert/localhost-key.pem'),
//     cert: fs.readFileSync('./cert/localhost.pem'),
// };

// const server = https.createServer(options, app);
// ONLY FOR DEV

const server = http.createServer(app);

const wss = new WebSocketServer({ server });

setInterval(() => {
    wss.clients.forEach((ws) => {
        if (ws.isAlive === false) {
            if (connectedUsersMap.has(ws.userToken)) {
                connectedUsersMap.delete(ws.userToken);
            }
            return ws.terminate();
        }

        ws.isAlive = false;

        ws.ping();
    });
}, 30000);

wss.on('connection', (ws, req) => {
    ws.isAlive = true;

    const url = new URL(req.url, 'https://127.0.0.1');

    const tokenURL = url.searchParams.get('token');

    if (!checkWebSocketConnection(tokenURL, connect) || !tokenURL)
        return ws.close(1008, 'user_not_found');

    ws.userToken = tokenURL;

    if (!connectedUsersMap.has(tokenURL)) {
        connectedUsersMap.set(tokenURL, ws);
    } else {
        const webSocketBody = connectedUsersMap.get(tokenURL);
        webSocketBody.isAlive = false;
        webSocketBody.terminate();
        connectedUsersMap.delete(tokenURL);
        connectedUsersMap.set(tokenURL, ws);
    }

    ws.on('pong', () => {
        ws.isAlive = true;
    });

    ws.on('message', (data) => {
        try {
            const resultMessage = JSON.parse(data.toString());
            if (
                resultMessage.type &&
                resultMessage.type === 'unmount_component' &&
                connectedUsersMap.has(resultMessage.tokenUser)
            ) {
                const websocketBody = connectedUsersMap.get(
                    resultMessage.tokenUser
                );
                websocketBody.isAlive = false;
                websocketBody.terminate();
                connectedUsersMap.delete(resultMessage.tokenUser);
            }
        } catch (error) {
            console.log(
                'Cannot get message from websocket channel, error -> ',
                error
            );
        }
    });

    // ws.on('close', (code, reason) =>
    //     console.log('Connection end, code -> ' + code + ' ' + reason)
    // );
    // ONLY FOR DEBUG/DEV

    // console.log('Websocket connection is success');
    // ONLY FOR DEBUG/DEV
});

const connect = connectionToDB();

try {
    await connect.query('SELECT 1');
    console.log('Success connection to DB');
} catch (error) {
    console.log('Error check connection\n', error);
    process.exit(1);
}

// app.use(
//     cors({
//         origin: 'https://localhost:5173',
//         credentials: true,
//     })
// );
// ONLY FOR DEBUG/DEV

app.get('/checkAuthUser', commonLimiter, async (req, res) => {
    const userToken = req.cookies.userAuthToken;

    if (!userToken) {
        return res.status(401).json({ error: true });
    } else {
        const resultCheck = await checkCorrectToken(
            req.cookies.userAuthToken,
            connect
        );
        // Check uuid from db and cookie
        if (resultCheck.error === false && resultCheck.login) {
            return res.status(200).json({
                statusAuth: true,
                loginAuth: resultCheck.login,
                token: resultCheck.token,
            });
        } else {
            return res.status(404).json({ statusAuth: false });
        }
    }
});

app.post('/regNewUser', loginRegLimiter, (req, res) => {
    const data = req.body;
    validateNewUser(
        validateDate(data.loginUser, data.passwordInputUser),
        connect,
        data,
        res
    );
});

app.post('/deleteTokenAuth', commonLimiter, (req, res) => {
    if (connectedUsersMap.has(req.cookies.userAuthToken)) {
        const webSocketBody = connectedUsersMap.get(req.cookies.userAuthToken);
        webSocketBody.terminate();
        connectedUsersMap.delete(req.cookies.userAuthToken);
    }

    res.clearCookie('userAuthToken', {
        httpOnly: true,
        secure: true,
        maxAge: 7 * 24 * 60 * 60 * 1000,
        sameSite: 'none',
        path: '/',
    });

    return res.status(200).json({ statusDeleted: true });
});

app.post('/checkLoginForm', loginRegLimiter, (req, res) => {
    const data = req.body;

    checkLoginForm(
        validateDate(data.login, data.password),
        connect,
        data.login,
        data.password,
        res
    );
});

app.post('/findUser', commonLimiter, async (req, res) => {
    const data = req.body;

    if (data.loginInSearch.length > 0 && data.loginInSearch.length <= 20) {
        const resultSearch = await searchUser(
            data.loginInSearch,
            data.loginOfUser,
            connect
        );

        if (resultSearch && resultSearch.length) {
            res.status(200).json({ resultSearch });
        } else {
            return res.status(404).json({});
        }
    }
});

app.post('/sendMessage', messageLimiter, async (req, res) => {
    const tokenAuthorMessage = req.cookies.userAuthToken;

    const data = req.body;

    if ((data.withWhoChat && data.messageText, tokenAuthorMessage)) {
        const resultCreatedChat = await checkExistChat(
            tokenAuthorMessage,
            data.withWhoChat,
            data.messageText,
            connect
        );

        if (resultCreatedChat) {
            return res.status(200).json({});
        }
    }
    // Cannot create chat or send message
    return res.status(400).json({});
});

app.post('/getChatIdAndMessages', commonLimiter, async (req, res) => {
    const data = req.body;

    if (!req.cookies.userAuthToken || req.cookies.userAuthToken.length !== 36) {
        return res.status(404).json({ messages: [], error: 'uncorrect_token' });
    }

    getChatId(req.cookies.userAuthToken, data.withWho, connect, res);
});

app.get('/getActiveUserChats', commonLimiter, async (req, res) => {
    const data = req.cookies.userAuthToken;

    if (!data || data.length !== 36)
        return res.status(404).json({ error: 'uncorrect_data' });

    const resultGetActiveChats = await getActiveChats(data, connect);

    if (resultGetActiveChats && resultGetActiveChats.length) {
        return res
            .status(200)
            .json({ tree_active_chats: resultGetActiveChats });
    } else {
        return res.status(404).json({ error: 'not_found_active_chats' });
    }
});
const port = 3000;

server.listen(port, () => {
    console.log('Server is started and listen');
});
