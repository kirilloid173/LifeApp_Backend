import { formDate } from './formDate.js';
import { connectedUsersMap } from './store/connectedUsers.js';
import { updateMessagesUser } from './updateMessagesUser.js';
async function sendMessage(chatId, tokenAuthorMessage, message, connect) {
    const nowTime = formDate(new Date());
    try {
        await connect.query(
            'INSERT INTO messages (chat_id, sender_uuid, message, date_time) VALUES (?, ?, ?, ?)',
            [chatId, tokenAuthorMessage, message, nowTime]
        );
        const [rows] = await connect.query(
            'SELECT first_user_token, second_user_token FROM chats WHERE chat_id = ? LIMIT 1',
            [chatId]
        );
        if (rows.length) {
            const resultStatus = connectedUsersMap.has(rows[0].first_user_token)
                ? rows[0].first_user_token
                : connectedUsersMap.has(rows[0].second_user_token)
                ? rows[0].second_user_token
                : null;

            if (resultStatus) {
                updateMessagesUser(chatId, connect);
                console.log('UpdatedMessages is activated? chatId -> ', chatId);
            }
        }
        return true;
    } catch (error) {
        console.log('Error, cannot send new message, error -> ', error);
        return false;
    }
}

export { sendMessage };
