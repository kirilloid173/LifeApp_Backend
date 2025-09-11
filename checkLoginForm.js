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

async function checkPassword(password_hash, passwordValue) {
    const passwordCorrect = await bcrypt.compare(passwordValue, password_hash);
    console.log('status password -> ', passwordCorrect);
    return passwordCorrect;
}

async function checkDataInDB(connect, loginValue, passwordValue, res) {
    const [rows] = await connect.query(
        'SELECT login, password_hash, uuid_user FROM users WHERE login = ? LIMIT 1',
        [loginValue]
    );
    if (rows.length === 1) {
        if (await checkPassword(rows[0].password_hash, passwordValue)) {
            createTokenToUser(res, rows);
        }
    }
    return res.status(404).json({
        tokenCreated: false,
        error: 'user_not_found',
    });
}

async function checkLoginForm(
    resultValidate,
    connect,
    loginValue,
    passwordValue,
    res
) {
    if (resultValidate) {
        checkDataInDB(connect, loginValue, passwordValue, res);
    } else
        return res.status(401).json({
            tokenCreated: false,
            error: 'incorrect_data',
        });
}

export { checkLoginForm };
