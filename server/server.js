import express from "express";
import cors from "cors";
import pg from "pg";
import dotenv from "dotenv";

dotenv.config(); // Cargar .env

const { Pool } = pg;

const app = express();
app.use(express.json());

app.use(cors({
    origin: [
        "https://gomezpmario.github.io",
        "http://localhost:3000",
        "https://gestor-de-turnos-nine.vercel.app/"
    ],
    methods: ["GET", "POST", "DELETE"],
    credentials: true
}));

if (!process.env.DATABASE_URL) {
    console.error("Falta la variable de entorno DATABASE_URL");
}

// Quitamos ?sslmode=... de la URL (si lo hubiera) para que mande la config ssl de abajo.
const connectionString = (process.env.DATABASE_URL || "").replace(/([?&])sslmode=[^&]*&?/, "$1").replace(/[?&]$/, "");

const pool = new Pool({
    connectionString,
    ssl: { rejectUnauthorized: false },
    max: 1,
    idleTimeoutMillis: 10000,
});

// Obtener todos los turnos
app.get("/api/shifts", async (req, res) => {
    try {
        const { rows } = await pool.query(`
            SELECT
                id,
                to_char(date, 'YYYY-MM-DD') AS date,
                name
            FROM shifts
            ORDER BY date, id
        `);
        res.json({ items: rows });
    } catch (err) {
        console.error("Error al obtener turnos:", err);
        res.status(500).json({ error: "Error interno del servidor" });
    }
});

// Crear un turno
app.post("/api/shifts", async (req, res) => {
    try {
        const { date, name } = req.body;
        const { rows } = await pool.query(
            `INSERT INTO shifts (date, name) VALUES ($1, $2)
             RETURNING id, to_char(date, 'YYYY-MM-DD') AS date, name`,
            [date, name]
        );
        res.json(rows[0]);
    } catch (err) {
        console.error("Error al crear turno:", err);
        res.status(500).json({ error: "Error interno del servidor" });
    }
});

// Borrar un turno
app.delete("/api/shifts/:id", async (req, res) => {
    try {
        await pool.query("DELETE FROM shifts WHERE id = $1", [req.params.id]);
        res.sendStatus(200);
    } catch (err) {
        console.error("Error al borrar turno:", err);
        res.status(500).json({ error: "Error interno del servidor" });
    }
});

// Solo escuchamos el puerto si NO estamos en producción (para que te funcione en local)
if (process.env.NODE_ENV !== 'production') {
    const PORT = process.env.PORT || 8090;
    app.listen(PORT, () => {
        console.log(`Backend corriendo en local puerto ${PORT}`);
    });
}

// IMPORTANTE: Exportar 'app' por defecto para que Vercel lo coja como Serverless Function
export default app;