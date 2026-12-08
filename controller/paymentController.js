const { randomUUID } = require("crypto");
const { createOrder, fetchOrder } = require("../services/cashFreeServices");
const PaymentOrder = require("../models/paymentOrderModel");
const User = require("../models/userModel");

const PREMIUM_PRICE_INR = 1999;

const createPaymentOrder = async (req, res) => {
  try {
    const customerPhone = String(req.body.customerPhone || "").trim();

    if (!/^\d{10,15}$/.test(customerPhone)) {
      return res.status(400).json({
        success: false,
        message: "A valid customer phone number is required",
      });
    }

    const user = await User.findByPk(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.isPremium) {
      return res.status(409).json({
        success: false,
        message: "This account already has Premium",
      });
    }

    const orderId = `ORDER-${randomUUID()}`;
    const customerID = String(req.user.id);

    const order = await createOrder(
      orderId,
      PREMIUM_PRICE_INR,
      "INR",
      customerID,
      customerPhone,
    );

    await PaymentOrder.create({
      orderId: order.order_id || orderId,
      paymentSessionId: order.payment_session_id || null,
      amount: PREMIUM_PRICE_INR,
      currency: order.order_currency || "INR",
      customerPhone,
      status: order.order_status || "ACTIVE",
      userId: req.user.id,
    });

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    console.error("Failed to create payment order:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to create payment order",
    });
  }
};

const getPaymentStatus = async (req, res) => {
  try {
    const savedOrder = await PaymentOrder.findOne({
      where: { orderId: req.params.orderId },
    });

    if (!savedOrder) {
      return res.status(404).json({
        success: false,
        message: "Payment order not found",
      });
    }

    const order = await fetchOrder(savedOrder.orderId);
    const status = String(order.order_status || savedOrder.status).toUpperCase();
    await savedOrder.update({ status });

    const paidCorrectAmount =
      status === "PAID" &&
      Number(order.order_amount) === Number(savedOrder.amount) &&
      order.order_currency === savedOrder.currency &&
      Number(savedOrder.amount) === PREMIUM_PRICE_INR &&
      savedOrder.currency === "INR";

    if (paidCorrectAmount) {
      await User.update(
        { isPremium: true },
        { where: { id: savedOrder.userId } },
      );
    }

    return res.status(200).json({
      success: true,
      orderId: savedOrder.orderId,
      status,
      premiumActivated: paidCorrectAmount,
    });
  } catch (error) {
    console.error("Failed to fetch payment status:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch payment status",
    });
  }
};

const getPremiumStatus = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: ["id", "isPremium"],
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      isPremium: user.isPremium,
    });
  } catch (error) {
    console.error("Failed to fetch Premium status:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch Premium status",
    });
  }
};

module.exports = { createPaymentOrder, getPaymentStatus, getPremiumStatus };
