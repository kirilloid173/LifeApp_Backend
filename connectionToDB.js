import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

export function connectionToDB() {
    const connection = mysql.createPool({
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

    return connection;
}

export default connectionToDB;
