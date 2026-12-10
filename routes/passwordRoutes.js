const express = require("express");
const {
  showResetPasswordForm,
  resetPassword,
} = require("../controller/passwordController");

const router = express.Router();

router.get("/resetpassword/:requestId", showResetPasswordForm);
router.post("/resetpassword", resetPassword);

module.exports = router;
