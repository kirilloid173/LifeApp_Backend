import { formDate } from './formDate.js';
import bcrypt from 'bcrypt';
async function createNewUser(state, keyConnectToDB, dataInputs, res) {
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
                return res.status(409).json({
                    statusCreated: false,
                    error: true,
                    typeError: 'already_exist',
                });
            }
        }

        async function createNewUser() {
            try {
                const hashPassword = await bcrypt.hash(
                    dataInputs.passwordUser,
                    10
                );
                console.log(hashPassword.length);
                await key.query(
                    'INSERT INTO users (login, password, date) VALUES (?, ?, ?)',
                    [dataInputs.loginUser, hashPassword, nowTime]
                );
                console.log('length date -> ', nowTime.length);
                console.log('New user success added to DB!');
                return res
                    .status(200)
                    .json({ statusCreated: true, error: false });
            } catch (error) {
                console.log('Error, cannot created new user -> ', error);
                return res
                    .status(400)
                    .json({ error: true, typeError: 'unknown_error' });
            }
        }
    }
}
export { createNewUser };
