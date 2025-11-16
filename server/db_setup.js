// server/db_setup.js
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config(); // Cargar .env

async function setupDatabase() {
    console.log('Iniciando configuración de la base de datos...');

    // Conexión temporal sin especificar la base de datos para poder crearla si no existe
    const tempPool = mysql.createPool({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        port: process.env.DB_PORT,
        waitForConnections: true,
        connectionLimit: 5,
        ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: true } : false
    });

    const dbName = process.env.DB_NAME;

    try {
        // 1. Crear la base de datos si no existe
        await tempPool.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
        console.log(`Base de datos '${dbName}' asegurada.`);

        // 2. Conexión final al pool (incluyendo la base de datos)
        const pool = mysql.createPool({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: dbName, // Ahora sí especificamos la DB
            port: process.env.DB_PORT,
            waitForConnections: true,
            connectionLimit: 10,
            ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: true } : false
        });

        // 3. Crear la tabla 'shifts' si no existe
        const createTableQuery = `
            CREATE TABLE IF NOT EXISTS shifts (
                id INT AUTO_INCREMENT PRIMARY KEY,
                date DATE NOT NULL,
                name VARCHAR(100) NOT NULL,
                INDEX idx_date (date)
            );
        `;
        await pool.query(createTableQuery);
        console.log('Tabla "shifts" lista.');

        await pool.end();
        console.log('Configuración de base de datos completada.');

    } catch (error) {
        console.error('Error durante la configuración de la base de datos:', error.message);
        process.exit(1);
    }
}

setupDatabase();