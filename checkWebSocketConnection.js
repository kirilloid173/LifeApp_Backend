async function checkWebSocketConnection(tokenUser, connect) {
    const [rows] = await connect.query(
        'SELECT uuid_user FROM users WHERE uuid_user = ? LIMIT 1',
        [tokenUser]
    );

    if (rows.length === 1) {
        return true;
    }

    return false;
}

export { checkWebSocketConnection };
