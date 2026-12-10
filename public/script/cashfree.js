const premiumPhone = document.getElementById("premium-phone");
const premiumPayButton = document.getElementById("premium-pay-button");
const premiumMessage = document.getElementById("premium-message");
const premiumBadge = document.getElementById("premium-badge");
const premiumTrigger = document.getElementById("premium-trigger");
const premiumDialog = document.getElementById("premium-dialog");
const premiumCloseButton = document.getElementById("premium-close");

const publishPremiumStatus = (isPremium) => {
  window.dispatchEvent(
    new CustomEvent("premium-status-loaded", { detail: isPremium }),
  );
};

const getAuthHeaders = () => ({
  authorization: localStorage.getItem("token"),
});

const loadPremiumStatus = async (notifyLeaderboard = false) => {
  const token = localStorage.getItem("token");
  if (!token) {
    publishPremiumStatus(false);
    return false;
  }

  try {
    const response = await axios.get("/payment/premium-status", {
      headers: getAuthHeaders(),
    });

    if (response.data.isPremium) {
      premiumTrigger.hidden = true;
      premiumBadge.hidden = false;
      if (notifyLeaderboard) {
        window.dispatchEvent(new Event("premium-status-changed"));
      }
      publishPremiumStatus(true);
      if (premiumDialog.open) {
        premiumDialog.close();
      }
      return true;
    }

    premiumTrigger.hidden = false;
    premiumBadge.hidden = true;
    publishPremiumStatus(false);
    return false;
  } catch (error) {
    console.error("Could not load Premium status:", error);
    premiumMessage.textContent =
      error.response?.data?.message || "Could not load Premium status.";
    publishPremiumStatus(false);
    return false;
  }
};

premiumTrigger.addEventListener("click", () => {
  premiumMessage.textContent = "";
  premiumDialog.showModal();
  premiumPhone.focus();
});

premiumCloseButton.addEventListener("click", () => {
  premiumDialog.close();
});

const checkReturnedPayment = async (orderId) => {
  premiumMessage.textContent = "Verifying your payment...";

  try {
    const response = await axios.get(
      `/payment/payment-status/${encodeURIComponent(orderId)}`,
    );

    premiumMessage.textContent = response.data.premiumActivated
      ? "Payment successful. Premium is now active."
      : `Payment status: ${response.data.status}. Premium activates after successful payment.`;
    await loadPremiumStatus(response.data.premiumActivated);
  } catch (error) {
    console.error("Could not verify the payment:", error);
    premiumMessage.textContent =
      error.response?.data?.message || "Could not verify your payment.";
    premiumMessage.hidden = false;
  }
};

premiumPayButton.addEventListener("click", async () => {
  premiumMessage.textContent = "";
  const token = localStorage.getItem("token");

  if (!token) {
    premiumMessage.textContent = "Please log in before upgrading.";
    premiumMessage.hidden = false;
    return;
  }

  if (!premiumPhone.reportValidity()) {
    return;
  }

  if (typeof window.Cashfree !== "function") {
    premiumMessage.textContent = "Cashfree checkout could not be loaded.";
    premiumMessage.hidden = false;
    return;
  }

  premiumPayButton.disabled = true;
  premiumMessage.textContent = "Preparing your Premium order...";
  premiumMessage.hidden = false;

  try {
    const response = await axios.post(
      "/payment/create-order",
      { customerPhone: premiumPhone.value.trim() },
      { headers: getAuthHeaders() },
    );

    const paymentSessionId = response.data.order?.payment_session_id;
    if (!response.data.success || !paymentSessionId) {
      throw new Error("The payment order did not return a checkout session.");
    }

    const cashfree = window.Cashfree({ mode: "sandbox" });
    await cashfree.checkout({
      paymentSessionId,
      redirectTarget: "_self",
    });
    premiumMessage.textContent = "Complete your payment in the Cashfree checkout.";
  } catch (error) {
    console.error("Could not start Premium checkout:", error);
    premiumMessage.textContent =
      error.response?.data?.message || error.message || "Could not start checkout.";
  } finally {
    premiumPayButton.disabled = false;
  }
});

const paymentOrderId = new URLSearchParams(window.location.search).get(
  "payment_order",
);
if (paymentOrderId) {
  checkReturnedPayment(paymentOrderId);
} else {
  loadPremiumStatus();
}
