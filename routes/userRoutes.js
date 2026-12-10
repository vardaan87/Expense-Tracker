const express = require("express");
const {
  login,
  signUp,
  forgotPassword,
} = require("../controller/userController.js");

const router = express.Router();

router.post("/signup", signUp);
router.post("/login", login);
router.post("/forgotpassword", forgotPassword);

module.exports = router;
