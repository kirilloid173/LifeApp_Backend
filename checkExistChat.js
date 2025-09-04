import { checkCorrectData } from './checkCorrectData.js';
import { createNewChat } from './createNewChat.js';
import { validateMessagesData } from './validateMessagesData.js';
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

    const [rows] = await connect.query(
        'SELECT chat_id FROM chats WHERE first_user_token = ? AND second_user_token = ? LIMIT 1',
        [tokenAuthorMessage, uuidSecondUser[0].uuid_user]
    );

    if (!rows.length) {
        validateAndCorrectData(
            tokenAuthorMessage,
            withWho,
            messageText,
            connect
        );
    }
    // else {
    //     // console.log('Chat not created, already exist');
    // }
}

function validateAndCorrectData(
    tokenAuthorMessage,
    withWho,
    messageText,
    connect
) {
    if (
        validateMessagesData(tokenAuthorMessage, withWho, messageText) &&
        checkCorrectData(tokenAuthorMessage, withWho, connect)
    ) {
        try {
            createNewChat(tokenAuthorMessage, withWho, messageText, connect);
        } catch (error) {
            return false; // if cannot create chat
        }
    } else return false; // error validate or correct data
}

export { checkExistChat };
