import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const SSL_CONFIG = process.env.DB_SSL === "true" ? {
    ca: process.env.DB_CA,
    rejectUnauthorized: true
} : false;

async function setupDatabase() {
    console.log("⚙️ Ejecutando migraciones...");

    const tempPool = mysql.createPool({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        port: process.env.DB_PORT,
        ssl: SSL_CONFIG
    });

    const dbName = process.env.DB_NAME;

    await tempPool.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
    console.log(`📁 DB '${dbName}' creada/verificada`);

    const pool = mysql.createPool({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: dbName,
        port: process.env.DB_PORT,
        ssl: SSL_CONFIG
    });

    await pool.query(`
        CREATE TABLE IF NOT EXISTS shifts (
            id INT AUTO_INCREMENT PRIMARY KEY,
            date DATE NOT NULL,
            name VARCHAR(100) NOT NULL,
            INDEX idx_date (date)
        )
    `);

    console.log("📄 Tabla 'shifts' lista");

    await tempPool.end();
    await pool.end();
}

export default setupDatabase;
