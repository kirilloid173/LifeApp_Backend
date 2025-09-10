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
        validateAndCorrectData(
            tokenAuthorMessage,
            withWho,
            messageText,
            connect
        );
    } else {
        // If chat already created, just send message
        validateAndCorrectData(
            tokenAuthorMessage,
            withWho,
            messageText,
            connect,
            'just_send_message',
            resultRows[0].chat_id
        );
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
        if (type && type === 'just_send_message' && chatId !== 0) {
            if (sendMessage(chatId, tokenAuthorMessage, messageText, connect)) {
                return true;
            }
        }
        try {
            createNewChat(tokenAuthorMessage, withWho, messageText, connect);
        } catch (error) {
            return false; // if cannot create chat
        }
    } else return false; // error validate or correct data
}

export { checkExistChat };
