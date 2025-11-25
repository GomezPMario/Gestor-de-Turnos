// import express from "express";
// import cors from "cors";
// import mysql from "mysql2/promise";
// import dotenv from "dotenv";

// dotenv.config(); // Cargar .env

// const app = express();
// app.use(cors());
// app.use(express.json());

// // Configuración SSL
// const SSL_CONFIG =
//     process.env.DB_SSL === "true"
//         ? {
//             ca: process.env.DB_CA,
//             rejectUnauthorized: true,
//         }
//         : false;

// // Crear pool de conexiones
// const pool = mysql.createPool({
//     host: process.env.DB_HOST,
//     user: process.env.DB_USER,
//     password: process.env.DB_PASSWORD,
//     database: process.env.DB_NAME,
//     port: process.env.DB_PORT,
//     waitForConnections: true,
//     connectionLimit: 10,
//     ssl: SSL_CONFIG,
// });

// // =====================
// //     RUTAS API
// // =====================

// // Obtener todos los turnos
// app.get("/shifts", async (req, res) => {
//     try {
//         const [rows] = await pool.query(`
//             SELECT
//                 id,
//                 DATE_FORMAT(date, '%Y-%m-%d') AS date,
//                 name
//             FROM shifts
//             ORDER BY date
//         `);
//         res.json({ items: rows });

//     } catch (err) {
//         console.error("Error al obtener turnos:", err);
//         res.status(500).json({ error: "Error interno del servidor" });
//     }
// });

// // Crear un turno
// app.post("/shifts", async (req, res) => {
//     try {
//         const { date, name } = req.body;

//         const [result] = await pool.query(
//             "INSERT INTO shifts(date, name) VALUES (?, ?)",
//             [date, name]
//         );

//         const [row] = await pool.query("SELECT * FROM shifts WHERE id = ?", [
//             result.insertId,
//         ]);

//         res.json(row[0]);
//     } catch (err) {
//         console.error("Error al crear turno:", err);
//         res.status(500).json({ error: "Error interno del servidor" });
//     }
// });

// // Borrar un turno
// app.delete("/shifts/:id", async (req, res) => {
//     try {
//         await pool.query("DELETE FROM shifts WHERE id = ?", [req.params.id]);
//         res.sendStatus(200);
//     } catch (err) {
//         console.error("Error al borrar turno:", err);
//         res.status(500).json({ error: "Error interno del servidor" });
//     }
// });

// // =====================
// //     INICIAR SERVIDOR
// // =====================

// const PORT = process.env.PORT || 8090;

// app.listen(PORT, () => {
//     console.log(`Backend corriendo en puerto ${PORT}`);
// });

import express from "express";
import cors from "cors";
import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config(); // Cargar .env

const app = express();
app.use(express.json());

app.use(cors({
    origin: [
        "https://gomezpmario.github.io",   // ⚠️ PON AQUÍ TU URL DE GITHUB PAGES
        "http://localhost:3000",
        "https://gestor-de-turnos-nine.vercel.app/"
    ],
    methods: ["GET", "POST", "DELETE"],
    credentials: true
}));

// Configuración SSL
const SSL_CONFIG =
    process.env.DB_SSL === "true"
        ? {
            ca: process.env.DB_CA,
            rejectUnauthorized: true,
        }
        : false;

// Crear pool de conexiones
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT,
    waitForConnections: true,
    connectionLimit: 10,
    ssl: SSL_CONFIG,
});

// =====================
//     RUTAS API
// =====================

// Obtener todos los turnos
app.get("/api/shifts", async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT 
                id,
                DATE_FORMAT(date, '%Y-%m-%d') AS date,
                name
            FROM shifts
            ORDER BY date, id  -- IMPORTANTE: Ordenar por fecha y ID para mantener el orden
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

        const [result] = await pool.query(
            "INSERT INTO shifts(date, name) VALUES (?, ?)",
            [date, name]
        );

        const [row] = await pool.query("SELECT * FROM shifts WHERE id = ?", [
            result.insertId,
        ]);

        res.json(row[0]);
    } catch (err) {
        console.error("Error al crear turno:", err);
        res.status(500).json({ error: "Error interno del servidor" });
    }
});

// Borrar un turno
app.delete("/api/shifts/:id", async (req, res) => {
    try {
        await pool.query("DELETE FROM shifts WHERE id = ?", [req.params.id]);
        res.sendStatus(200);
    } catch (err) {
        console.error("Error al borrar turno:", err);
        res.status(500).json({ error: "Error interno del servidor" });
    }
});

// =====================
//     INICIAR SERVIDOR
// =====================

// const PORT = process.env.PORT || 8090;

// app.listen(PORT, () => {
//     console.log(`Backend corriendo en puerto ${PORT}`);
// });

// Solo escuchamos el puerto si NO estamos en producción (para que te funcione en local)
if (process.env.NODE_ENV !== 'production') {
    const PORT = process.env.PORT || 8090;
    app.listen(PORT, () => {
        console.log(`Backend corriendo en local puerto ${PORT}`);
    });
}

// IMPORTANTE: Exportar 'app' por defecto para que Vercel lo coja como Serverless Function
export default app;