async function checkCorrectToken(tokenUser, connect) {
    const [rows] = await connect.query(
        'SELECT uuid_user, login FROM users WHERE uuid_user = ? LIMIT 1',
        [tokenUser]
    );
    if (rows.length === 1) {
        return { error: false, login: rows[0].login };
    } else {
        return { error: true };
    }
}
export { checkCorrectToken };
