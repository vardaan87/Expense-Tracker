const { DataTypes } = require("sequelize");
const sequelize = require("../config/database.js");

const Expense = sequelize.define("Expense", {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: { min: 0.01 },
  },
  description: { type: DataTypes.TEXT, allowNull: false },
  category: {
    type: DataTypes.ENUM(
      "Food",
      "Petrol",
      "Salary",
      "Bills",
      "Shopping",
      "Entertainment",
      "Travel",
      "Other",
    ),
    allowNull: false,
  },
  note: { type: DataTypes.STRING, allowNull: true },
});

module.exports = Expense;
