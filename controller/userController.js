const User = require("../models/userModel");
const ForgotPasswordRequest = require("../models/forgotPasswordRequestModel");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const getBrevoClient = require("../utils/brevo");

const createToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET_KEY, { expiresIn: "1d" });
};

const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ where: { email } });

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User Not Found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (isMatch) {
      const token = createToken(user.id);

      res
        .status(200)
        .json({ success: true, message: "User Logged In Successfully", token });
    } else {
      res.status(401).json({ success: false, message: "User Not Authorized" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

const signUp = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    //Checking user already exists or not
    const exists = await User.findOne({ where: { email } });

    if (exists) {
      return res.json({ success: false, message: "User already exists." });
    }

    //Hashing user password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({ name, email, password: hashedPassword });

    //Generating Token
    const token = createToken(user.id);

    res.json({ success: true, message: "User Registered", token });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

const forgotPassword = async (req, res) => {
  const email = req.body.email;

  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  if (!senderEmail || !process.env.BREVO_API_KEY) {
    return res.status(503).json({
      success: false,
      message: "Email service is not configured.",
    });
  }

  try {
    const user = await User.findOne({ where: { email } });

    if (user) {
      const resetRequest = await ForgotPasswordRequest.create({
        userId: user.id,
      });
      const appUrl = "http://54.206.108.233/";
      const resetUrl = `${appUrl}/password/resetpassword/${resetRequest.id}`;

      const brevo = getBrevoClient();
      await brevo.transactionalEmails.sendTransacEmail({
        sender: {
          name: process.env.BREVO_SENDER_NAME || "Expense Tracker",
          email: senderEmail,
        },
        to: [{ email }],
        subject: "Expense Tracker password reset",
        textContent: `Use this link to reset your password: ${resetUrl}`,
        htmlContent: `<p>Use this link to reset your password:</p><p><a href="${resetUrl}">Reset password</a></p>`,
      });
    }

    return res.status(200).json({
      success: true,
      message: "If an account exists for that email, a message will be sent.",
    });
  } catch (error) {
    console.error("Forgot-password request failed:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to process the request.",
    });
  }
};

module.exports = { login, signUp, forgotPassword };
