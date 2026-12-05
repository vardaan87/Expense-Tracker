const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const User = sequelize.define(
  "User",
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(30), allowNull: false },
    email: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: { isEmail: true },
      unique: true,
    },
    password: { type: DataTypes.STRING(100), allowNull: false },
  },
  { timestamps: true },
);

module.exports = User;
