const handleSignup = async (event) => {
  event.preventDefault();
  const name = event.target.name.value.trim();
  const email = event.target.email.value.trim();
  const password = event.target.password.value;

  const user = {
    name,
    email,
    password,
  };

  try {
    const response = await axios.post("/user/signup", user);
    if (response.data.success) {
      localStorage.setItem("token", response.data.token);
      alert(response.data.message);
      event.target.reset();
      window.location.href = "/expense.html";
    } else {
      alert(response.data.message);
    }
  } catch (error) {
    alert(error.response?.data?.message || "Unable to sign up");
  }
};

const handleLogin = async (event) => {
  event.preventDefault();

  const email = event.target.email.value.trim();
  const password = event.target.password.value;

  const user = { email, password };

  try {
    const response = await axios.post("/user/login", user);

    if (response.data.success) {
      localStorage.setItem("token", response.data.token);
      alert(response.data.message);
      window.location.href = "/expense.html";
    } else {
      alert(response.data.message);
    }
  } catch (error) {
    alert(error.response?.data?.message || "Unable to log in");
  }
};

const handleForgotPassword = async (event) => {
  event.preventDefault();

  const form = event.currentTarget;
  const email = form.email.value.trim();
  const status = document.getElementById("forgot-password-status");
  const submitButton = form.querySelector('button[type="submit"]');

  status.hidden = true;
  submitButton.disabled = true;
  submitButton.textContent = "Sending...";

  try {
    const response = await axios.post("/user/forgotpassword", { email });
    status.textContent =
      response.data.message ||
      "If an account exists for that email, reset instructions will be sent.";
    status.hidden = false;
    form.reset();
  } catch (error) {
    status.textContent =
      error.response?.data?.message || "Unable to process the request.";
    status.hidden = false;
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Send reset link";
  }
};
