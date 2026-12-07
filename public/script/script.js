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

const handleLogout = () => {
  localStorage.removeItem("token");
  window.location.href = "/";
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
    const token = localStorage.getItem("token");
    const response = await axios.post("/expense/add", expense, {
      headers: { authorization: token },
    });

    if (response.data.success) {
      message.textContent = "Expense saved to the database.";
      event.target.reset();
      await loadExpenses();
    } else {
      message.textContent = response.data.message;
    }
  } catch (error) {
    console.error("Could not save expense in database:", error);
    message.textContent =
      error.response?.data?.message || "Could not save the expense.";
  }
};

const addExpenseItem = (list, expense) => {
  const item = document.createElement("li");
  const details = document.createElement("span");
  details.textContent = `${expense.category} - ${expense.description} (${Number(expense.amount).toFixed(2)})`;

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "delete-btn";
  deleteButton.textContent = "Delete";
  deleteButton.addEventListener("click", () => {
    handleDeleteExpense(expense.id, item);
  });

  item.append(details, deleteButton);
  list.append(item);
};

const handleDeleteExpense = async (expenseId, item) => {
  if (!window.confirm("Delete this expense?")) {
    return;
  }

  const message = document.getElementById("expense-message");

  try {
    const token = localStorage.getItem("token");
    const response = await axios.delete(`/expense/delete/${expenseId}`, {
      headers: { authorization: token },
    });

    if (response.data.success) {
      item.remove();
      message.textContent = "Expense deleted.";
    } else {
      message.textContent = response.data.message;
    }
  } catch (error) {
    console.error("Could not delete expense:", error);
    message.textContent =
      error.response?.data?.message || "Could not delete the expense.";
  }
};

const loadExpenses = async () => {
  const list = document.getElementById("expense-list");
  const message = document.getElementById("expense-message");

  try {
    const token = localStorage.getItem("token");

    const response = await axios.get("/expense", {
      headers: { authorization: token },
    });

    const expenses = response.data.expenses;
    list.textContent = "";

    expenses.forEach((expense) => {
      addExpenseItem(list, expense);
    });
  } catch (error) {
    console.error("Could not load expenses:", error);
    message.textContent =
      error.response?.data?.message || "Could not load expenses.";
  }
};

document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("expense-list")) {
    loadExpenses();
  }
});
