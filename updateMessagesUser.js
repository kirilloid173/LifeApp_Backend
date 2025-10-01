import WebSocket from 'ws';
import { connectedUsersMap } from './store/connectedUsers.js';

async function updateMessagesUser(chatId, connect) {
    const [usersChat] = await connect.query(
        'SELECT first_user_token, second_user_token FROM chats WHERE chat_id = ? LIMIT 1',
        [chatId]
    );

    const [newMessages] = await connect.query(
        'SELECT message, sender_uuid FROM messages WHERE chat_id = ? ORDER BY id ASC LIMIT 25',
        [chatId]
    );

    if (newMessages.length) {
        //Send to first user (chat room)
        if (connectedUsersMap.has(usersChat[0].first_user_token)) {
            const webSocketBody = connectedUsersMap.get(
                usersChat[0].first_user_token
            );

            const resultSendData = newMessages;

            for (let i = 0; i < resultSendData.length; i++) {
                resultSendData[i].authorMessage =
                    resultSendData[i].sender_uuid === webSocketBody.userToken
                        ? true
                        : false;
                delete resultSendData[i].sender_uuid;
            }
            if (
                webSocketBody.readyState === WebSocket.OPEN &&
                webSocketBody.isAlive
            ) {
                webSocketBody.send(
                    JSON.stringify({
                        type: 'update_messages',
                        messages: resultSendData,
                    })
                );
            }
        }
        //Send to first user (chat room)

        //Send to second user (chat room)
        if (connectedUsersMap.has(usersChat[0].second_user_token)) {
            const webSocketBody = connectedUsersMap.get(
                usersChat[0].second_user_token
            );
            const resultSendData = newMessages;

            for (let i = 0; i < resultSendData.length; i++) {
                resultSendData[i].authorMessage =
                    resultSendData[i].sender_uuid === webSocketBody.userToken
                        ? true
                        : false;
                delete resultSendData[i].sender_uuid;
            }
            if (
                webSocketBody.readyState === WebSocket.OPEN &&
                webSocketBody.isAlive
            ) {
                webSocketBody.send(
                    JSON.stringify({
                        type: 'update_messages',
                        messages: resultSendData,
                    })
                );
            }
        }
        //Send to second user (chat room)
    }
}

export { updateMessagesUser };
