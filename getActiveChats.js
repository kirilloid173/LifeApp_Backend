async function getActiveChats(tokenUser, connect) {
    const [rowsActiveChats] = await connect.query(
        'SELECT message, messages.chat_id, date_time FROM messages INNER JOIN (SELECT chat_id, MAX(id) as last_id FROM messages GROUP BY chat_id) sub ON messages.chat_id = sub.chat_id AND messages.id = sub.last_id INNER JOIN users ON messages.sender_uuid = users.uuid_user WHERE messages.sender_uuid = ? LIMIT 30',
        [tokenUser]
    );

    if (rowsActiveChats.length) {
        const chatsIds = rowsActiveChats.map((result) => result.chat_id);

        const [getSecondUserLogin] = await connect.query(
            'SELECT login FROM users INNER JOIN chats ON users.uuid_user = CASE WHEN chats.first_user_token = ? THEN chats.second_user_token ELSE chats.first_user_token END WHERE chats.chat_id IN (?) LIMIT 30',
            [tokenUser, chatsIds]
        );

        if (getSecondUserLogin.length) {
            for (let i = 0; i < rowsActiveChats.length; i++) {
                delete rowsActiveChats[i].chat_id;
                rowsActiveChats[i].login = getSecondUserLogin[i].login;
            }

            return rowsActiveChats;
        }
    } else {
        const [getIdChats] = await connect.query(
            'SELECT chat_id FROM chats WHERE chats.first_user_token = ? OR chats.second_user_token = ? LIMIT 30',
            [tokenUser, tokenUser]
        );

        if (!getIdChats.length) return null;

        const resultIds = getIdChats.map((result) => result.chat_id);

        const [getLastMessages] = await connect.query(
            'SELECT messages.message, messages.date_time FROM messages INNER JOIN (SELECT messages.chat_id, MAX(messages.id) as last_id FROM messages GROUP BY messages.chat_id) sub ON messages.chat_id = sub.chat_id AND messages.id = sub.last_id WHERE messages.chat_id IN (?) LIMIT 30',
            [resultIds]
        );

        if (getLastMessages.length) {
            const [getSecondUserLogin] = await connect.query(
                'SELECT login FROM users INNER JOIN chats ON users.uuid_user = CASE WHEN chats.first_user_token = ? THEN chats.second_user_token ELSE chats.first_user_token END WHERE chats.chat_id IN (?) LIMIT 30',
                [tokenUser, resultIds]
            );

            if (getSecondUserLogin.length) {
                for (let i = 0; i < getLastMessages.length; i++) {
                    getLastMessages[i].login = getSecondUserLogin[i].login;
                }
                return getLastMessages;
            }
        }
        return null;
    }
    return null;
}

export { getActiveChats };
