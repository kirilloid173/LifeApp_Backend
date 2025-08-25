import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import connectionToDB from './connectionToDB.js';
import { validateDate } from './validateDate.js';
import { createNewUser } from './createNewUser.js';
const app = express();

const connect = connectionToDB();
try {
    const [rows, fields] = await connect.query('SELECT 1');
    console.log('Success connection to DB');
} catch (error) {
    console.log('Error check connection\n', error);
    process.exit(1);
}

app.use(
    cors({
        origin: 'http://localhost:5173',
        credentials: true,
    })
);

app.use(cookieParser());
app.use(express.json());

const port = 3000;

app.get('/checkAuthUser', (req, res) => {
    const requestResult = req.cookies.uuid_user;

    if (!requestResult) {
        return res.status(401).json({ error: true });
    } else if (requestResult) {
        return res.status(200).json({ statusAuth: true });
    }
});

app.post('/regNewUser', (req, res) => {
    const data = req.body;
    // console.log(data.loginUser);
    // console.log(data.passwordUser);
    createNewUser(
        validateDate(data.loginUser, data.passwordInputUser),
        connect,
        data,
        res
    );
});

app.listen(port, () => {
    console.log('Server is started and listen');
});
