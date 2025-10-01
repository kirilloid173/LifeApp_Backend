import { connectedUsersMap } from './store/connectedUsers.js';

async function getChatId(firstUserToken, secondUserLogin, connect, res) {
    const [rowSecondUserToken] = await connect.query(
        'SELECT uuid_user FROM users WHERE login = ? LIMIT 1',
        [secondUserLogin]
    );

    const secondUserToken = rowSecondUserToken[0].uuid_user;

    if (rowSecondUserToken.length) {
        const [rows] = await connect.query(
            'SELECT chat_id FROM chats WHERE first_user_token = ? AND second_user_token = ? OR second_user_token = ? AND first_user_token = ? LIMIT 1',
            [firstUserToken, secondUserToken, firstUserToken, secondUserToken]
        );

        const resultRows = rows.length ? rows : null;

        if (resultRows) {
            const [rowsMessagesChat] = await connect.query(
                'SELECT message, sender_uuid FROM messages WHERE chat_id = ? ORDER BY id ASC LIMIT 25',
                [resultRows[0].chat_id]
            );

            for (let i = 0; i < rowsMessagesChat.length; i++) {
                rowsMessagesChat[i].authorMessage =
                    rowsMessagesChat[i].sender_uuid === firstUserToken
                        ? true
                        : false;
                delete rowsMessagesChat[i].sender_uuid;
            }

            const statusOnlineUser = connectedUsersMap.has(rowSecondUserToken)
                ? true
                : false;

            return res.status(200).json({
                messages: rowsMessagesChat,
                status_online_user: statusOnlineUser,
            });
        }
    }
    return res.status(404).json({ messages: [] });
}

export { getChatId };
