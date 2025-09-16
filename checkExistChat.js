import { checkCorrectData } from './checkCorrectData.js';
import { createNewChat } from './createNewChat.js';
import { validateMessagesData } from './validateMessagesData.js';
import { sendMessage } from './sendMessage.js';
async function checkExistChat(
    tokenAuthorMessage,
    withWho,
    messageText,
    connect
) {
    const [checkAuthUser] = await connect.query(
        'SELECT uuid_user FROM users WHERE uuid_user = ? LIMIT 1',
        [tokenAuthorMessage]
    );

    if (!checkAuthUser.length) return false;

    const [uuidSecondUser] = await connect.query(
        'SELECT uuid_user FROM users WHERE login = ? LIMIT 1',
        [withWho]
    );

    const [rows] = await connect.query(
        'SELECT chat_id FROM chats WHERE first_user_token = ? AND second_user_token = ? OR second_user_token = ? AND first_user_token = ? LIMIT 1',
        [
            tokenAuthorMessage,
            uuidSecondUser[0].uuid_user,
            tokenAuthorMessage,
            uuidSecondUser[0].uuid_user,
        ]
    );

    const resultRows = rows.length ? rows : [];

    if (resultRows.length === 0) {
        // If chat not created, validate, correct data in DB and create new chat
        if (
            validateAndCorrectData(
                tokenAuthorMessage,
                withWho,
                messageText,
                connect
            )
        )
            return true;
    } else {
        // If chat already created, just send message
        if (
            validateAndCorrectData(
                tokenAuthorMessage,
                withWho,
                messageText,
                connect,
                'just_send_message',
                resultRows[0].chat_id
            )
        )
            return true;
    }
    return false;
}

function validateAndCorrectData(
    tokenAuthorMessage,
    withWho,
    messageText,
    connect,
    type,
    chatId = 0
) {
    if (
        validateMessagesData(tokenAuthorMessage, withWho, messageText) &&
        checkCorrectData(tokenAuthorMessage, withWho, connect)
    ) {
        // Just send message
        if (type && type === 'just_send_message' && chatId !== 0) {
            if (sendMessage(chatId, tokenAuthorMessage, messageText, connect)) {
                console.log('Send message is activated? Yeah?');
                return true;
            }
        }
        // Just send message

        try {
            if (
                createNewChat(tokenAuthorMessage, withWho, messageText, connect)
            )
                return true;
        } catch (error) {
            console.log('Cannot create new chat, error -> ', error);
            return false; // if cannot create chat
        }
    }
    // error validate or correct data
    return false;
}

export { checkExistChat };
