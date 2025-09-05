import { formDate } from './formDate.js';

async function sendMessage(chatId, tokenAuthorMessage, message, connect) {
    const nowTime = formDate(new Date());
    try {
        await connect.query(
            'INSERT INTO messages (chat_id, sender_uuid, message, date_time) VALUES (?, ?, ?, ?)',
            [chatId, tokenAuthorMessage, message, nowTime]
        );
        return true;
    } catch (error) {
        console.log('Error, cannot send new message');
        return false;
    }
}

export { sendMessage };
