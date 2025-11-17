// server/db_setup.js
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config(); // Cargar .env

// 🚨 Define la configuración SSL aquí
const SSL_CONFIG = process.env.DB_SSL === "true" ? {
    // Usamos el contenido de DB_CA para la autoridad de certificación (CA)
    ca: process.env.DB_CA,
    // Mantenemos la verificación estricta, ahora soportada por el certificado CA
    rejectUnauthorized: true
} : false;

async function setupDatabase() {
    console.log('Iniciando configuración de la base de datos...');

    // Conexión temporal
    const tempPool = mysql.createPool({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        port: process.env.DB_PORT,
        waitForConnections: true,
        connectionLimit: 5,
        ssl: SSL_CONFIG // 👈 USAR LA CONFIGURACIÓN SSL COMPLETA
    });

    const dbName = process.env.DB_NAME;

    try {
        // 1. Crear la base de datos (Requiere permisos de superusuario en la conexión temporal)
        await tempPool.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
        console.log(`Base de datos '${dbName}' asegurada.`);

        // 2. Conexión final al pool (incluyendo la base de datos)
        const pool = mysql.createPool({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: dbName,
            port: process.env.DB_PORT,
            waitForConnections: true,
            connectionLimit: 10,
            ssl: SSL_CONFIG // 👈 USAR LA CONFIGURACIÓN SSL COMPLETA
        });

        // ... (Resto del código para crear la tabla 'shifts') ...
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