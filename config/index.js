const { NODE_ENV = 'development' } = process.env;

const isProduction = NODE_ENV === 'production';

const config = {
  PORT: process.env.PORT || 3000,

  MONGODB_URI: process.env.MONGODB_URI
    || (isProduction ? undefined : 'mongodb://127.0.0.1:27017/promora'),

  JWT_SECRET: process.env.JWT_SECRET
    || (isProduction ? undefined : 'dev-secret'),
};

module.exports = config;
