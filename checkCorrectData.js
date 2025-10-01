function checkCorrectData(tokenAuthorMessage, withWho, connect) {
    if (checkExistDataInDB(tokenAuthorMessage, withWho, connect)) {
        return true;
    } else {
        return false;
    }
}

async function checkFirstUser(tokenAuthorMessage, connect) {
    const [rows] = await connect.query(
        'SELECT uuid_user FROM users WHERE uuid_user = ? LIMIT 1',
        [tokenAuthorMessage]
    );

    if (rows.length) {
        return true;
    } else {
        return false;
    }
}

async function checkSecondUser(withWho, connect) {
    const [rows] = await connect.query(
        'SELECT login FROM users WHERE login = ? LIMIT 1',
        [withWho]
    );

    if (rows.length) {
        return true;
    } else {
        return false;
    }
}

function checkExistDataInDB(tokenAuthorMessage, withWho, connect) {
    if (!checkFirstUser(tokenAuthorMessage, connect)) {
        return false;
    }

    if (!checkSecondUser(withWho, connect)) {
        return false;
    }

    return true;
}

export { checkCorrectData };
