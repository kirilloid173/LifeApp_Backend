async function checkCorrectToken(tokenUser, connect) {
    const [rows] = await connect.query(
        'SELECT uuidUser FROM users WHERE uuidUser = ? LIMIT 1',
        [tokenUser]
    );
    if (rows.length !== 0) {
        console.log('USER IS YES');
    } else {
        console.log('USER IS NO');
    }
}
export { checkCorrectToken };
