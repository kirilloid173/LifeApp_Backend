import { formDate } from './formDate.js';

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
        const [result] = await connect.query(
            'INSERT INTO chats (first_user_token, second_user_token) VALUES (?, ?)',
            [tokenAuthorMessage, rows[0].uuid_user]
        );
        console.log(rows[0].uuid_user);
        // if (result.affectedRows === 1) {
        //     const nowTime = formDate(new Date());
        //     await connect.query(
        //         'INSERT INTO messages (chat_id, sender_uuid, message, date) VALUES (?, ?, ?, ?)',
        //         [result.insertId, tokenAuthorMessage, messageText, nowTime]
        //     );
        // }
        // ДОДЕЛАТЬ
    }
}

export { createNewChat };
