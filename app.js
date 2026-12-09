require('dotenv').config();

const express = require('express');
const cors = require('cors');

const connectDatabase = require('./config/database');
const config = require('./config');

const errorHandler = require('./middlewares/errorHandler');

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const promotionRoutes = require('./routes/promotions');
const statisticsRoutes = require('./routes/statistics');
const favoritesRoutes = require('./routes/favorites');

const app = express();

// ORÍGENES AUTORIZADOS
const allowedOrigins = [
  'http://localhost:5173',
  'https://promora-fronend.vercel.app',
  process.env.CLIENT_URL,
  process.env.FRONTEND_URL,
].filter(Boolean);

// CONFIGURACIÓN CORS
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      const error = new Error('Origen no autorizado por CORS');
      error.statusCode = 403;
      error.publicMessage = 'No tienes autorización para acceder a este servidor.';

      return callback(error);
    },
    credentials: true,
  }),
);

// LÍMITE DEL CUERPO DE LAS SOLICITUDES
app.use(express.json({ limit: '100kb' }));

// RUTA PRINCIPAL
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'Bienvenido a la API de PROMORA',
    status: 'Servidor activo',
  });
});

// RUTA DE ESTADO
app.get('/api/status', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'API de PROMORA funcionando correctamente',
  });
});

// RUTAS DE LA API
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/promotions', promotionRoutes);
app.use('/api/statistics', statisticsRoutes);
app.use('/api/favorites', favoritesRoutes);

// RUTA NO ENCONTRADA
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'La ruta solicitada no existe.',
  });
});

// MANEJO CENTRALIZADO DE ERRORES
app.use(errorHandler);

// CONEXIÓN A BASE DE DATOS E INICIO DEL SERVIDOR
const startServer = async () => {
  try {
    await connectDatabase();

    app.listen(config.PORT, () => {
      console.log(`Servidor PROMORA ejecutándose en el puerto ${config.PORT}`);
    });
  } catch (error) {
    console.error('No fue posible iniciar el servidor:', error.message);
    process.exit(1);
  }
};

startServer();

module.exports = app;
