require("dotenv").config();
const express = require("express");
const authRoutes = require("./routes/authRoutes.js");
const sequelize = require("./config/database.js");

const app = express();
const PORT = 3000;

//Middlewares
app.use(express.static("public"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/user", authRoutes);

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
