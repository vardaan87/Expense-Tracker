const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const PaymentOrder = sequelize.define(
  "PaymentOrder",
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    orderId: { type: DataTypes.STRING(100), allowNull: false, unique: true },
    paymentSessionId: { type: DataTypes.STRING(255), allowNull: true },
    amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: { min: 0.01 },
    },
    currency: { type: DataTypes.STRING(10), allowNull: false, defaultValue: "INR" },
    customerPhone: { type: DataTypes.STRING(15), allowNull: false },
    status: { type: DataTypes.STRING(30), allowNull: false, defaultValue: "ACTIVE" },
  },
  { timestamps: true },
);

module.exports = PaymentOrder;
