require("dotenv").config();
const express = require("express");
const authRoutes = require("./routes/userRoutes.js");
const expenseRoutes = require("./routes/expenseRoutes.js");
const sequelize = require("./config/database.js");
const User = require("./models/userModel.js");
const Expense = require("./models/expenseModel.js");

const app = express();
const PORT = 3000;

//Middlewares
app.use(express.static("public"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

//Association
User.hasMany(Expense, { foreignKey: "userId" });
Expense.belongsTo(User, { foreignKey: "userId" });

//Routes
app.use("/user", authRoutes);
app.use("/expense", expenseRoutes);

const connection = async () => {
  try {
    await sequelize.authenticate();
    console.log("MySQL connection established.");

    sequelize.sync();
    console.log("Database tables are ready.");

    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error(error);
  }
};
connection();
