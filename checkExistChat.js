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
    const [uuidSecondUser] = await connect.query(
        'SELECT uuid_user FROM users WHERE login = ? LIMIT 1',
        [withWho]
    );

    const [rowsChatIdFirstTry] = await connect.query(
        'SELECT chat_id FROM chats WHERE first_user_token = ? AND second_user_token = ? LIMIT 1',
        [tokenAuthorMessage, uuidSecondUser[0].uuid_user]
    );

    const [rowsChatIdSecondTry] = await connect.query(
        'SELECT chat_id FROM chats WHERE second_user_token = ? AND first_user_token = ? LIMIT 1',
        [tokenAuthorMessage, uuidSecondUser[0].uuid_user]
    );

    const resultRows = rowsChatIdFirstTry.length
        ? rowsChatIdFirstTry
        : rowsChatIdSecondTry.length
        ? rowsChatIdSecondTry
        : [];

    if (!resultRows.length) {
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
