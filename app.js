const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDatabase = require("./config/database");

const authRoutes = require("./routes/auth");
const usersRoutes = require("./routes/users");
const promotionsRoutes = require("./routes/promotions");
const statisticsRoutes = require("./routes/statistics");
const favoritesRoutes = require("./routes/favorites");

const app = express();
const PORT = process.env.PORT || 3000;

const allowedOrigins = [
  "http://localhost:5173",
  "https://promora-fronend.vercel.app",
  process.env.CLIENT_URL,
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Origen no autorizado por CORS"));
    },
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(express.json({ limit: "10mb" }));

app.get("/", (req, res) => {
  res.status(200).json({
    message: "¡Bienvenido al backend de PROMORA!",
    status: "Servidor funcionando correctamente",
  });
});

app.get("/api/status", (req, res) => {
  res.status(200).json({
    success: true,
    message: "La API de PROMORA está activa",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/promotions", promotionsRoutes);
app.use("/api/statistics", statisticsRoutes);
app.use("/api/favorites", favoritesRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "La ruta solicitada no existe.",
  });
});

app.use((error, req, res, next) => {
  console.error("Error del servidor:", error.message);

  res.status(error.status || 500).json({
    success: false,
    message:
      process.env.NODE_ENV === "production"
        ? "Ha ocurrido un error interno del servidor."
        : error.message,
  });
});

const startServer = async () => {
  try {
    await connectDatabase();

    app.listen(PORT, () => {
      console.log(`🚀 PROMORA backend ejecutándose en el puerto ${PORT}`);
    });
  } catch (error) {
    console.error("No fue posible iniciar PROMORA:", error.message);
    process.exit(1);
  }
};

startServer();
