// config/database.js
const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
dotenv.config(); // Assure que les variables d'environnement sont chargées

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

async function connect() {
    // Vérifie si la connexion est possible
    const connection = await pool.getConnection();
    connection.release();
}

module.exports = { pool, connect };