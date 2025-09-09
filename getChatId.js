async function getChatId(firstUserToken, secondUserLogin, connect, res) {
    const [rows] = await connect.query(
        'SELECT uuid_user FROM users WHERE login = ? LIMIT 1',
        [secondUserLogin]
    );
    const secondUserToken = rows[0].uuid_user;
    if (rows.length) {
        const [rowsChatIdFirstTry] = await connect.query(
            'SELECT chat_id FROM chats WHERE first_user_token = ? AND second_user_token = ? LIMIT 1',
            [firstUserToken, secondUserToken]
        );

        const [rowsChatIdSecondTry] = await connect.query(
            'SELECT chat_id FROM chats WHERE second_user_token = ? AND first_user_token = ? LIMIT 1',
            [firstUserToken, secondUserToken]
        );

        if (rowsChatIdFirstTry.length || rowsChatIdSecondTry.length) {
            const resultRows = rowsChatIdFirstTry.length
                ? rowsChatIdFirstTry
                : rowsChatIdSecondTry;

            const [rowsMessagesChat] = await connect.query(
                'SELECT message, sender_uuid FROM messages WHERE chat_id = ? LIMIT 10',
                [resultRows[0].chat_id]
            );

            for (let i = 0; i < rowsMessagesChat.length; i++) {
                rowsMessagesChat[i].authorMessage =
                    rowsMessagesChat[i].sender_uuid === firstUserToken
                        ? true
                        : false;
                delete rowsMessagesChat[i].sender_uuid;
            }
            return res.status(200).json({ messages: rowsMessagesChat });
        }
    }
    return res.status(404).json({ messages: [] });
}

export { getChatId };
