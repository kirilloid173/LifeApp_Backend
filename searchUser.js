async function searchUser(login, connect) {
    const [rows] = await connect.query(
        'SELECT login FROM users WHERE login LIKE ? LIMIT 10',
        [`${login}%`]
    );
    console.log(rows);
}

export { searchUser };
