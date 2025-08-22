import { formDate } from './formDate.js';
async function createNewUser(state, keyConnectToDB, dataInputs) {
    if (state) {
        // state = true, if all validation (login, password) is ok
        const key = keyConnectToDB;
        const nowTime = formDate(new Date());

        checkAuthUser();

        async function checkAuthUser() {
            const [rows] = await key.query(
                'SELECT id FROM users WHERE login = ? LIMIT 1',
                [dataInputs.loginUser]
            );

            if (!(rows.length > 0)) {
                createNewUser();
            } else {
                console.log('That user is already exist in DB, cancel');
            }
        }

        async function createNewUser() {
            try {
                await key.query(
                    'INSERT INTO users (login, password, date) VALUES (?, ?, ?)',
                    [dataInputs.loginUser, dataInputs.passwordUser, nowTime]
                );
                console.log('New user success added to DB!');
            } catch (error) {
                console.log('Error, cannot created new user -> ', error);
            }
        }
    }
}
export { createNewUser };
