const User = require("../models/userModel");

const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ where: { email } });

    if (user.password === password) {
      res.json({ success: true, message: "User Logged In Successfully" });
    }
  } catch (error) {
    console.error(error);
  }
};

const signUp = async (req, res) => {
  const { name, email, password } = req.body;

  const user = await User.create({ name, email, password });

  res.json({ success: true, message: "User Registered" });
};

module.exports = { login, signUp };
