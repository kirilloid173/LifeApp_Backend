import express from 'express';
import dotenv from 'dotenv';

const app = express();
dotenv.config();

const port = 3000;

app.get('/getInfoUser', (req, res) => {
    res.send('Test work man');
    console.log('Data is senden');
    console.log('Name DB is -> ', process.env.MYSQL_DATABASE);
});

app.listen(port, () => {
    console.log('Server is started and listen');
});
