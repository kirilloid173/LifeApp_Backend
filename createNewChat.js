import { formDate } from './formDate.js';
import { updateMessagesUser } from './updateMessagesUser.js';
import { connectedUsersMap } from './store/connectedUsers.js';
async function createNewChat(
    tokenAuthorMessage,
    withWho,
    messageText,
    connect
) {
    const [rows] = await connect.query(
        'SELECT uuid_user FROM users WHERE login = ? LIMIT 1',
        [withWho]
    );
    if (rows.length) {
        try {
            const [result] = await connect.query(
                'INSERT INTO chats (first_user_token, second_user_token) VALUES (?, ?)',
                [tokenAuthorMessage, rows[0].uuid_user]
            );

            if (result.affectedRows === 1) {
                const nowTime = formDate(new Date());

                await connect.query(
                    'INSERT INTO messages (chat_id, sender_uuid, message, date_time) VALUES (?, ?, ?, ?)',
                    [result.insertId, tokenAuthorMessage, messageText, nowTime]
                );

                // upper create chat, in down is send message (websocket)
                const [rowsFindUser] = await connect.query(
                    'SELECT first_user_token, second_user_token FROM chats WHERE chat_id = ? LIMIT 1',
                    [result.insertId]
                );

                if (rowsFindUser.length) {
                    const resultStatus = connectedUsersMap.has(
                        rowsFindUser[0].first_user_token
                    )
                        ? rowsFindUser[0].first_user_token
                        : connectedUsersMap.has(
                              rowsFindUser[0].second_user_token
                          )
                        ? rowsFindUser[0].second_user_token
                        : null;

                    if (resultStatus) {
                        updateMessagesUser(result.insertId, connect);
                    }
                }
                return true;
            }
        } catch (error) {
            console.log('Cannot create new chat, error -> ', error);

            return false;
        }
        return false;
    }
}

export { createNewChat };
