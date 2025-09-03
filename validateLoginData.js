function validateLogin(loginInput) {
    if (loginInput.length === 0) return false;
    if (!/^[A-Za-z0-9]+$/.test(loginInput)) return false;
    if (!(loginInput.length >= 1 && loginInput.length <= 20)) return false;
    return true;
}

function validatePassword(passwordInputUser) {
    if (passwordInputUser.length === 0) return false;
    if (!(passwordInputUser.length >= 1 && passwordInputUser.length <= 60))
        return false;
    return true;
}

function validateDate(loginInput, passwordInputUser) {
    if (validateLogin(loginInput) && validatePassword(passwordInputUser)) {
        return true;
    }
    return false;
}

export { validateDate };
