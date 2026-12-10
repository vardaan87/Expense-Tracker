const path = require("path");
const bcrypt = require("bcrypt");
const sequelize = require("../config/database");
const User = require("../models/userModel");
const ForgotPasswordRequest = require("../models/forgotPasswordRequestModel");

const showResetPasswordForm = async (req, res) => {
  try {
    const resetRequest = await ForgotPasswordRequest.findOne({
      where: { id: req.params.requestId, isactive: true },
    });

    if (!resetRequest) {
      return res
        .status(400)
        .send("This password reset link is invalid or has already been used.");
    }

    return res.sendFile(path.join(__dirname, "../views/resetpassword.html"));
  } catch (error) {
    console.error("Could not check the password reset link:", error);
    return res.status(500).send("Unable to check the password reset link.");
  }
};

const resetPassword = async (req, res) => {
  const { requestId, password } = req.body || {};

  if (
    typeof requestId !== "string" ||
    typeof password !== "string" ||
    !password
  ) {
    return res.status(400).json({
      success: false,
      message: "A reset request and new password are required.",
    });
  }

  let requestIsActive = false;

  try {
    await sequelize.transaction(async (transaction) => {
      const resetRequest = await ForgotPasswordRequest.findOne({
        where: { id: requestId, isactive: true },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!resetRequest) {
        return;
      }

      requestIsActive = true;
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);
      const [updatedUsers] = await User.update(
        { password: hashedPassword },
        { where: { id: resetRequest.userId }, transaction },
      );

      if (updatedUsers === 0) {
        throw new Error("The account for this reset request was not found.");
      }

      await resetRequest.update({ isactive: false }, { transaction });
    });

    if (!requestIsActive) {
      return res.status(400).json({
        success: false,
        message: "This password reset link is invalid or has already been used.",
      });
    }

    return res.json({
      success: true,
      message: "Password updated. You can now log in.",
    });
  } catch (error) {
    console.error("Could not reset the password:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to reset the password.",
    });
  }
};

module.exports = { showResetPasswordForm, resetPassword };
