const resetPasswordForm = document.getElementById("reset-password-form");

resetPasswordForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const form = event.currentTarget;
  const message = document.getElementById("reset-password-message");
  const submitButton = form.querySelector('button[type="submit"]');
  const requestId = window.location.pathname.split("/").pop();
  const password = form.password.value;

  submitButton.disabled = true;
  submitButton.textContent = "Updating...";

  try {
    const response = await axios.post("/password/resetpassword", {
      requestId,
      password,
    });
    message.textContent = response.data.message;
    form.reset();
  } catch (error) {
    message.textContent =
      error.response?.data?.message || "Unable to reset the password.";
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Update password";
  }
});
