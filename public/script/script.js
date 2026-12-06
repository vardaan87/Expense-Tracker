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
      alert(response.data.message);
      window.location.href = "/expense.html";
    } else {
      alert(response.data.message);
    }
  } catch (error) {
    alert(error.response?.data?.message || "Unable to log in");
  }
};

const handleExpenseSubmit = async (event) => {
  event.preventDefault();

  const expense = {
    amount: Number(event.target.amount.value),
    description: event.target.description.value,
    category: event.target.category.value,
  };
  const message = document.getElementById("expense-message");
  const list = document.getElementById("expense-list");

  try {
    const response = await axios.post("/expense/add", expense);

    if (response.data.success) {
      const item = document.createElement("li");
      item.textContent = `${expense.category} - ${expense.description} (${expense.amount.toFixed(2)})`;
      list.prepend(item);
      message.textContent = "Expense saved on this device.";
      event.target.reset();
    } else {
      alert(response.data.message);
    }
  } catch (error) {
    console.error("Could not save expense in database:", error);
    message.textContent = "Could not save the expense on database.";
  }
};
