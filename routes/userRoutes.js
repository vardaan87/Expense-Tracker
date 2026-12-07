const express = require("express");
const { login, signUp } = require("../controller/userController.js");

const router = express.Router();

router.post("/signup", signUp);
router.post("/login", login);

module.exports = router;
