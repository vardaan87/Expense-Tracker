const express = require("express");
const authenticate = require("../middleware/authentication");
const requirePremium = require("../middleware/premiumAuthentication");
const { getLeaderboard } = require("../controller/premiumController");

const router = express.Router();

router.get("/leaderboard", authenticate, requirePremium, getLeaderboard);

module.exports = router;
