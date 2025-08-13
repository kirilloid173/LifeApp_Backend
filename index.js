import express from 'express';

const app = express();
const port = 3000;

app.get('/getInfoUser', (req, res) => {
    res.send('Test work man');
    console.log('Data is senden');
});

app.listen(port, () => {
    console.log('Server is started and listen');
});
