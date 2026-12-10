require("dotenv").config();
const express = require("express");
const authRoutes = require("./routes/userRoutes.js");
const passwordRoutes = require("./routes/passwordRoutes.js");
const expenseRoutes = require("./routes/expenseRoutes.js");
const paymentRoutes = require("./routes/paymentRoutes.js");
const premiumRoutes = require("./routes/premiumRoutes.js");
const sequelize = require("./config/database.js");
const User = require("./models/userModel.js");
const Expense = require("./models/expenseModel.js");
const PaymentOrder = require("./models/paymentOrderModel.js");
const ForgotPasswordRequest = require("./models/forgotPasswordRequestModel.js");
const main = require("./services/geminiServices.js");

const app = express();
const PORT = 3000;

//Middlewares
app.use(express.static("public"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

//Association
User.hasMany(Expense, { foreignKey: "userId" });
Expense.belongsTo(User, { foreignKey: "userId" });

User.hasMany(PaymentOrder, { foreignKey: "userId" });
PaymentOrder.belongsTo(User, { foreignKey: "userId" });

User.hasMany(ForgotPasswordRequest, { foreignKey: "userId" });
ForgotPasswordRequest.belongsTo(User, { foreignKey: "userId" });

//Routes
app.use("/user", authRoutes);
app.use("/password", passwordRoutes);
app.use("/expense", expenseRoutes);
app.use("/payment", paymentRoutes);
app.use("/premium", premiumRoutes);

const connection = async () => {
  try {
    await sequelize.authenticate();
    console.log("MySQL connection established.");

    await sequelize.sync();
    console.log("Database tables are ready.");

    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error(error);
  }
};
connection();
