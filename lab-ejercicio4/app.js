const express = require("express");
const mysql = require("mysql2/promise");

const app = express();
const PORT = 3000;

const dbConfig = {
  host: "db",
  user: "usuario",
  password: "usuariopass",
  database: "tienda",
};

let pool;

async function waitForDatabase(maxRetries = 15, delayMs = 2000) {
  for (let attempt = 1; attempt <= maxRetries; attempt += 1) {
    try {
      pool = mysql.createPool(dbConfig);
      await pool.query("SELECT 1");
      console.log("Conexion a MySQL establecida.");
      return;
    } catch (error) {
      console.error(
        `Intento ${attempt}/${maxRetries}: MySQL no disponible todavía (${error.message})`
      );

      if (attempt === maxRetries) {
        throw new Error("No se pudo conectar a MySQL despues de varios intentos.");
      }

      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
}

app.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM productos");
    res.json(rows);
  } catch (error) {
    res.status(500).json({
      error: "Error al consultar productos",
      detalle: error.message,
    });
  }
});

async function startServer() {
  try {
    await waitForDatabase();
    app.listen(PORT, () => {
      console.log(`Servidor iniciado en puerto ${PORT}`);
    });
  } catch (error) {
    console.error("No se pudo iniciar la aplicacion:", error.message);
    process.exit(1);
  }
}

startServer();
