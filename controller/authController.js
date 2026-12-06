const User = require("../models/userModel");
const bcrypt = require("bcrypt");

const login = async (req, res) => {
  const email = req.body.email?.trim().toLowerCase();
  const password = req.body.password;

  try {
    if (!email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Email and password are required" });
    }

    const user = await User.findOne({ where: { email } });

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User Not Found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (isMatch) {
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
  const name = req.body.name?.trim();
  const email = req.body.email?.trim().toLowerCase();
  const password = req.body.password;

  if (!name || !email || !password) {
    return res
      .status(400)
      .json({ success: false, message: "Name, email, and password are required" });
  }

  //Checking user already exists or not
  const exists = await User.findOne({ where: { email } });

  if (exists) {
    return res.json({ success: false, message: "User already exists." });
  }

  //Hashing user password
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  await User.create({ name, email, password: hashedPassword });

  res.json({ success: true, message: "User Registered" });
};

module.exports = { login, signUp };
