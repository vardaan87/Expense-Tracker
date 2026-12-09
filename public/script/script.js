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
      window.dispatchEvent(new Event("expense-data-changed"));
    } else {
      message.textContent = response.data.message;
    }
  } catch (error) {
    console.error("Could not save expense in database:", error);
    message.textContent =
      error.response?.data?.message || "Could not save the expense.";
  }
};

const addExpenseItem = (list, expense, index) => {
  const item = document.createElement("li");
  item.className = "expense-item";

  const number = document.createElement("span");
  number.className = "expense-cell expense-number";
  number.textContent = `${index}.`;

  const category = document.createElement("span");
  category.className = "expense-cell";
  category.textContent = expense.category;

  const description = document.createElement("span");
  description.className = "expense-cell expense-description";
  description.textContent = expense.description;

  const amount = document.createElement("span");
  amount.className = "expense-cell expense-amount";
  amount.textContent = `INR ${Number(expense.amount).toFixed(2)}`;

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "delete-btn";
  deleteButton.textContent = "Delete";
  deleteButton.addEventListener("click", () => {
    handleDeleteExpense(expense.id);
  });

  item.append(number, category, description, amount, deleteButton);
  list.append(item);
};

const handleDeleteExpense = async (expenseId) => {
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
      message.textContent = "Expense deleted.";
      await loadExpenses();
      window.dispatchEvent(new Event("expense-data-changed"));
    } else {
      message.textContent = response.data.message;
    }
  } catch (error) {
    console.error("Could not delete expense:", error);
    message.textContent =
      error.response?.data?.message || "Could not delete the expense.";
  }
};

const initializeCategorySuggestions = () => {
  const form = document.querySelector(".expense-column form");
  const descriptionInput = document.getElementById("description");
  const categoryInput = document.getElementById("category");
  const status = document.getElementById("category-suggestion-status");

  if (!form || !descriptionInput || !categoryInput || !status) {
    return;
  }

  let timeout;
  let requestId = 0;
  let suggestedCategory = null;

  descriptionInput.addEventListener("input", () => {
    requestId += 1;
    const activeRequestId = requestId;
    clearTimeout(timeout);

    if (categoryInput.value === suggestedCategory) {
      categoryInput.value = "";
    }
    suggestedCategory = null;
    status.textContent = "";

    const description = descriptionInput.value.trim();
    if (!description) {
      return;
    }

    timeout = setTimeout(async () => {
      status.textContent = "Getting an AI category suggestion...";

      try {
        const token = localStorage.getItem("token");
        const response = await axios.post(
          "/expense/suggest-category",
          { description },
          { headers: { authorization: token } },
        );

        if (
          activeRequestId !== requestId ||
          descriptionInput.value.trim() !== description
        ) {
          return;
        }

        const category = response.data.category;
        const categoryExists = Array.from(categoryInput.options).some(
          (option) => option.value === category,
        );
        if (!categoryExists) {
          throw new Error("AI returned an unsupported expense category");
        }

        if (!categoryInput.value) {
          categoryInput.value = category;
          suggestedCategory = category;
          status.textContent = `AI suggestion: ${category}. You can change it.`;
        } else {
          status.textContent = `AI suggestion: ${category}. Your selection was kept.`;
        }
      } catch (error) {
        if (activeRequestId !== requestId) {
          return;
        }

        console.error("Could not suggest an expense category:", error);
        status.textContent =
          error.response?.data?.message ||
          "AI suggestion unavailable. Choose a category manually.";
      }
    }, 500);
  });

  form.addEventListener("reset", () => {
    requestId += 1;
    clearTimeout(timeout);
    suggestedCategory = null;
    status.textContent = "";
  });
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

    expenses.forEach((expense, index) => {
      addExpenseItem(list, expense, index + 1);
    });
  } catch (error) {
    console.error("Could not load expenses:", error);
    message.textContent =
      error.response?.data?.message || "Could not load expenses.";
  }
};

document.addEventListener("DOMContentLoaded", () => {
  initializeCategorySuggestions();

  if (document.getElementById("expense-list")) {
    loadExpenses();
  }
});
