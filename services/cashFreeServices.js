const { Cashfree, CFEnvironment } = require("cashfree-pg");

const cashfree = new Cashfree(
  CFEnvironment.SANDBOX,
  "TEST430329ae80e0f32e41a393d78b923034",
  "TESTaf195616268bd6202eeb3bf8dc458956e7192a85",
);

const createOrder = async (
  orderId,
  orderAmount,
  orderCurrency = "INR",
  customerID,
  customerPhone,
) => {
  if (!orderId || !orderAmount || !customerID || !customerPhone) {
    throw new Error("Order ID, amount, customer ID, and phone are required.");
  }

  const expiryDate = new Date(Date.now() + 60 * 60 * 1000);
  const request = {
    order_amount: orderAmount,
    order_currency: orderCurrency,
    order_id: orderId,
    order_expiry_time: expiryDate.toISOString(),
    customer_details: {
      customer_id: customerID,
      customer_phone: customerPhone,
    },
    order_meta: {
      return_url: `http://54.206.108.233/expense.html?payment_order=${encodeURIComponent(orderId)}`,
      payment_methods: "ccc,upi,nb",
    },
  };

  const response = await cashfree.PGCreateOrder(request);
  return response.data;
};

const fetchOrder = async (orderId) => {
  const response = await cashfree.PGFetchOrder(orderId);
  return response.data;
};

module.exports = { createOrder, fetchOrder };
