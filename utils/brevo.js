const { BrevoClient } = require("@getbrevo/brevo");

let brevo;

const getBrevoClient = () => {
  const apiKey = process.env.BREVO_API_KEY;

  if (!apiKey) {
    const error = new Error("BREVO_API_KEY is not configured.");
    error.statusCode = 503;
    throw error;
  }

  if (!brevo) {
    brevo = new BrevoClient({ apiKey });
  }

  return brevo;
};

module.exports = getBrevoClient;
