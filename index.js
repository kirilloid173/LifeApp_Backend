import express from 'express';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import cors from 'cors';

const app = express();
dotenv.config();

app.use(
    cors({
        origin: 'http://localhost:5173',
        credentials: true,
    })
);

app.use(cookieParser());

const port = 3000;

app.get('/checkAuthUser', (req, res) => {
    const requestResult = req.cookies.uuid_user;

    if (!requestResult) {
        return res.status(401).json({ error: true, statusAuth: false });
    } else if (requestResult) {
        return res.status(200).json({ error: false, statusAuth: true });
    }
});

app.listen(port, () => {
    console.log('Server is started and listen');
});
