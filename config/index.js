const { NODE_ENV = 'development' } = process.env;

const isProduction = NODE_ENV === 'production';

module.exports = {
  PORT: process.env.PORT || 3000,

  MONGODB_URI: isProduction
    ? process.env.MONGODB_URI
    : process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/promora',

  JWT_SECRET: isProduction
    ? process.env.JWT_SECRET
    : process.env.JWT_SECRET || 'dev-secret',
};
