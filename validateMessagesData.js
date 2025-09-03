function validateMessagesData(tokenAuthorMessage, withWho, messageText) {
    if (tokenAuthorMessage.length !== 36) return false;

    if (withWho.length <= 0) return false;

    if (messageText.length <= 0 || messageText.length > 1000) return false;

    if (!/^[A-Za-z0-9]+$/.test(withWho)) return false;

    if (!/^[a-z0-9\-]+$/.test(tokenAuthorMessage)) return false;

    return true;
}

export { validateMessagesData };
