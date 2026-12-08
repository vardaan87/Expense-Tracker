const express = require("express");
const authenticate = require("../middleware/authentication");
const {
  createPaymentOrder,
  getPaymentStatus,
  getPremiumStatus,
} = require("../controller/paymentController");

const router = express.Router();

router.post("/create-order", authenticate, createPaymentOrder);
router.get("/payment-status/:orderId", getPaymentStatus);
router.get("/premium-status", authenticate, getPremiumStatus);

module.exports = router;
