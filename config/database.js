const { Sequelize } = require("sequelize");

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASS,
  {
    host: process.env.RDS_ENDPOINT,
    dialect: process.env.DIALECT,
    logging: false,
  },
);

module.exports = sequelize;
