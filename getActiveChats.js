async function getActiveChats(tokenUser, connect) {
    const [rowsActiveChats] = await connect.query(
        'SELECT message, date_time, users.login FROM messages INNER JOIN (SELECT chat_id, MAX(id) as last_id FROM messages GROUP BY chat_id) sub ON messages.chat_id = sub.chat_id AND messages.id = sub.last_id INNER JOIN users ON messages.sender_uuid = users.uuid_user WHERE messages.sender_uuid = ? LIMIT 30',
        [tokenUser]
    );
    if (rowsActiveChats.length) {
        return rowsActiveChats;
    }
    return null;
}

export { getActiveChats };
