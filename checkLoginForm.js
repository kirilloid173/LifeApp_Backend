import bcrypt from 'bcrypt';

async function createTokenToUser(res, objectData) {
    res.cookie('userAuthToken', objectData[0].uuid_user, {
        httpOnly: true,
        secure: true,
        maxAge: 7 * 24 * 60 * 60 * 1000,
        sameSite: 'none',
        path: '/',
    });
    return res.status(200).json({ tokenCreated: true });
}

async function checkPassword(objectData, passwordValue) {
    const passwordHash = objectData[0].password_hash;
    const passwordCorrect = await bcrypt.compare(passwordValue, passwordHash);
    return passwordCorrect;
}

async function checkLoginInDB(connect, loginValue, passwordValue, res) {
    const [rows] = await connect.query(
        'SELECT login, password_hash, uuid_user FROM users WHERE login = ? LIMIT 1',
        [loginValue]
    );
    if (rows.length > 0) {
        if (checkPassword(rows, passwordValue)) {
            createTokenToUser(res, rows);
        }
    }
    return false;
}

async function checkLoginForm(
    resultValidate,
    connect,
    loginValue,
    passwordValue,
    res
) {
    if (resultValidate) {
        if (await checkLoginInDB(connect, loginValue, passwordValue, res)) {
            createTokenToUser(connect, loginValue, res);
        } else {
            res.status(401).json({
                tokenCreated: false,
                error: 'incorrect_data',
            });
        }
    }
}

export { checkLoginForm };
