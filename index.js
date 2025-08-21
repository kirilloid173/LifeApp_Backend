import express from 'express';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import mysql from 'mysql2/promise';
// import regNewUser from './regNewUser';
const app = express();
dotenv.config();

try {
    const connectionDB = mysql.createPool({
        host: 'mysqlDB',
        user: 'root',
        password: process.env.MYSQL_ROOT_PASSWORD,
        database: process.env.MYSQL_DATABASE,
        waitForConnections: true,
        connectionLimit: 15,
        namedPlaceholders: true,
        timezone: 'Z',
        charset: 'utf8mb4_general_ci',
    });
    console.log('Connection to DB is success');
} catch (error) {
    console.error('Error! Connection to DB is not available, error -> ', error);
    process.exit(1);
}

app.use(
    cors({
        origin: 'http://localhost:5173',
        credentials: true,
    })
);

app.use(cookieParser());
app.use(express.json());

const port = 3000;

app.get('/checkAuthUser', (req, res) => {
    const requestResult = req.cookies.uuid_user;

    if (!requestResult) {
        return res.status(401).json({ error: true });
    } else if (requestResult) {
        return res.status(200).json({ statusAuth: true });
    }
});

app.post('/regNewUser', (req, res) => {
    console.log(req.body);
    // regNewUser(req.body)
});

app.listen(port, () => {
    console.log('Server is started and listen');
});
