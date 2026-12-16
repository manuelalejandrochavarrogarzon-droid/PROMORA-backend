const dns = require('node:dns');
const mongoose = require('mongoose');
const config = require('./index');

dns.setServers(['8.8.8.8', '8.8.4.4']);

const connectDatabase = async () => {
  try {
    if (!config.MONGODB_URI) {
      throw new Error('No está configurada la variable MONGODB_URI.');
    }

    await mongoose.connect(config.MONGODB_URI);

    console.log('Conexión exitosa con MongoDB');
  } catch (error) {
    console.error('Error al conectar con MongoDB:', error.message);
    process.exit(1);
  }
};

module.exports = connectDatabase;
