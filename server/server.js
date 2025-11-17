import express from 'express';
import cors from 'cors';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config(); // cargar .env

const app = express();
app.use(cors());
app.use(express.json());

// Conexión MySQL
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT,
    waitForConnections: true,
    connectionLimit: 10,
    ssl: process.env.DB_SSL === "true"
        ? { ca: process.env.DB_CA, rejectUnauthorized: true }
        : false

});

// Obtener todos los turnos
app.get('/shifts', async (req, res) => {
    const [rows] = await pool.query('SELECT * FROM shifts ORDER BY date');
    res.json({ items: rows });
});

// Crear turno
app.post('/shifts', async (req, res) => {
    const { date, name } = req.body;
    const [result] = await pool.query(
        'INSERT INTO shifts(date, name) VALUES (?, ?)',
        [date, name]
    );
    const [row] = await pool.query('SELECT * FROM shifts WHERE id = ?', [result.insertId]);
    res.json(row[0]);
});

// Borrar turno
app.delete('/shifts/:id', async (req, res) => {
    await pool.query('DELETE FROM shifts WHERE id = ?', [req.params.id]);
    res.sendStatus(200);
});

const PORT = process.env.PORT || 8090;
app.listen(PORT, () => console.log(`Backend corriendo en puerto ${PORT}`));
