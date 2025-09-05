async function getChatId(firstUserToken, secondUserLogin, connect, res) {
    const [rows] = await connect.query(
        'SELECT uuid_user FROM users WHERE login = ? LIMIT 1',
        [secondUserLogin]
    );
    const secondUserToken = rows[0].uuid_user;

    if (rows.length) {
        const [rowsChatId] = await connect.query(
            'SELECT chat_id FROM chats WHERE first_user_token = ? AND second_user_token = ? LIMIT 1',
            [firstUserToken, secondUserToken]
        );
        if (rowsChatId.length) {
            const [rowsMessagesChat] = await connect.query(
                'SELECT message FROM messages WHERE chat_id = ? LIMIT 10',
                [rowsChatId[0].chat_id]
            );
            return res.status(200).json({ messages: rowsMessagesChat });
        }
    }
    return res.status(404).json({ messages: [] });
}

export { getChatId };
