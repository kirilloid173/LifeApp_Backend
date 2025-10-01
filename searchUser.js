async function searchUser(loginSearch, loginUser, connect) {
    const [rows] = await connect.query(
        'SELECT login FROM users WHERE login LIKE ? AND login <> ? LIMIT 10',
        [`${loginSearch}%`, loginUser]
    );

    return rows;
}

export { searchUser };
