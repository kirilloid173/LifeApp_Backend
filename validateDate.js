function validateLogin(loginInput) {
    if (loginInput.length === 0) return false;
    if (!/^[A-Za-z]+$/.test(loginInput)) return false;
    if (!(loginInput.length >= 1 && loginInput.length <= 30)) return false;
    return true;
}

function validatePassword(passwordInput) {
    if (passwordInput.length === 0) return false;
    if (!(passwordInput.length >= 1 && passwordInput.length <= 128))
        return false;
    return true;
}

function validateDate(loginInput, passwordInput) {
    if (validateLogin(loginInput) && validatePassword(passwordInput)) {
        return true;
    }
    return false;
}

export { validateDate };
