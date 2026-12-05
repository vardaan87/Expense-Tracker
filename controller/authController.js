const User = require("../models/userModel");

const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ where: { email } });

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User Not Found" });
    }

    if (user.password === password) {
      return res
        .status(200)
        .json({ success: true, message: "User Logged In Successfully" });
    } else {
      return res
        .status(401)
        .json({ success: false, message: "User Not Authorized" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

const signUp = async (req, res) => {
  const { name, email, password } = req.body;

  const user = await User.create({ name, email, password });

  res.json({ success: true, message: "User Registered" });
};

module.exports = { login, signUp };
