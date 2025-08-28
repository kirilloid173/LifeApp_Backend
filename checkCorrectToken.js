async function checkCorrectToken(tokenUser, connect) {
    const [rows] = await connect.query(
        'SELECT uuid_user FROM users WHERE uuid_user = ? LIMIT 1',
        [tokenUser]
    );
    if (rows.length !== 0) {
        return true;
    } else {
        return false;
    }
}
export { checkCorrectToken };
