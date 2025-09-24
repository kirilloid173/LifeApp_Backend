async function getActiveChats(tokenUser, connect) {
    const [rowsActiveChats] = await connect.query(
        'SELECT message, messages.chat_id, date_time FROM messages INNER JOIN (SELECT chat_id, MAX(id) as last_id FROM messages GROUP BY chat_id) sub ON messages.chat_id = sub.chat_id AND messages.id = sub.last_id INNER JOIN users ON messages.sender_uuid = users.uuid_user WHERE messages.sender_uuid = ? LIMIT 30',
        [tokenUser]
    );
    if (rowsActiveChats.length) {
        const chatsIds = rowsActiveChats.map((result) => result.chat_id);
        const [getSecondUserLogin] = await connect.query(
            'SELECT login FROM users INNER JOIN chats ON users.uuid_user = CASE WHEN first_user_token = ? THEN second_user_token ELSE first_user_token END WHERE chats.chat_id IN (?) LIMIT 30',
            [tokenUser, chatsIds]
        );
        if (getSecondUserLogin.length) {
            for (let i = 0; i < rowsActiveChats.length; i++) {
                delete rowsActiveChats[i].chat_id;
                rowsActiveChats[i].login = getSecondUserLogin[i].login;
            }
            return rowsActiveChats;
        }
    }
    return null;
}

export { getActiveChats };
