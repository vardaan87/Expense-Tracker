let currentExpensePage = 1;
let expensePageSize = 10;
let latestExpenseRequest = 0;
const EXPENSE_PAGE_SIZES = [5, 10, 20, 30, 40];
const EXPENSE_PAGE_SIZE_STORAGE_KEY = "expensePageSize";

const handleLogout = () => {
  localStorage.removeItem("token");
  window.location.href = "/";
};

const handleExpenseSubmit = async (event) => {
  event.preventDefault();

  const expense = {
    amount: Number(event.target.amount.value),
    description: event.target.description.value,
    note: event.target.note.value,
    category: event.target.category.value,
  };
  const message = document.getElementById("expense-message");

  try {
    const token = localStorage.getItem("token");
    const response = await axios.post("/expense/add", expense, {
      headers: { authorization: token },
    });

    if (response.data.success) {
      message.textContent = "Expense saved to the database.";
      event.target.reset();
      await loadExpenses(1);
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
  description.append(document.createTextNode(expense.description));
  if (expense.note) {
    const note = document.createElement("small");
    note.className = "expense-note";
    note.textContent = expense.note;
    description.append(note);
  }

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

  descriptionInput.addEventListener("change", async () => {
    const description = descriptionInput.value.trim();
    if (!description) {
      status.textContent = "";
      return;
    }

    status.textContent = "Getting an AI category suggestion...";

    try {
      const token = localStorage.getItem("token");
      const response = await axios.post(
        "/expense/suggest-category",
        { description },
        { headers: { authorization: token } },
      );

      if (descriptionInput.value.trim() !== description) {
        return;
      }

      categoryInput.value = response.data.category;
      status.textContent = `AI suggestion: ${response.data.category}. You can change it.`;
    } catch (error) {
      if (descriptionInput.value.trim() !== description) {
        return;
      }

      console.error("Could not suggest an expense category:", error);
      status.textContent =
        error.response?.data?.message ||
        "AI suggestion unavailable. Choose a category manually.";
    }
  });

  form.addEventListener("reset", () => {
    status.textContent = "";
  });
};

const loadExpenses = async (page = currentExpensePage) => {
  const list = document.getElementById("expense-list");
  const loadMessage = document.getElementById("expenses-load-message");
  const pageStatus = document.getElementById("expense-page-status");
  const previousButton = document.getElementById("expense-previous-page");
  const nextButton = document.getElementById("expense-next-page");
  const requestId = ++latestExpenseRequest;

  try {
    const token = localStorage.getItem("token");

    const response = await axios.get(
      `/expense?page=${page}&pageSize=${expensePageSize}`,
      { headers: { authorization: token } },
    );

    if (requestId !== latestExpenseRequest) {
      return;
    }

    const expenses = response.data.expenses;
    const pagination = response.data.pagination;
    currentExpensePage = pagination.page;
    loadMessage.hidden = true;
    loadMessage.textContent = "";
    list.textContent = "";
    document.getElementById("expense-table").hidden = expenses.length === 0;
    document.getElementById("expenses-empty-message").hidden =
      expenses.length !== 0;

    expenses.forEach((expense, index) => {
      const expenseNumber =
        (pagination.page - 1) * pagination.pageSize + index + 1;
      addExpenseItem(list, expense, expenseNumber);
    });

    pageStatus.textContent =
      `Page ${pagination.page} of ${Math.max(pagination.totalPages, 1)} ` +
      `(${pagination.totalExpenses} expenses)`;
    previousButton.disabled = pagination.page <= 1;
    nextButton.disabled = pagination.page >= pagination.totalPages;
  } catch (error) {
    if (requestId !== latestExpenseRequest) {
      return;
    }

    console.error("Could not load expenses:", error);
    document.getElementById("expense-table").hidden = true;
    document.getElementById("expenses-empty-message").hidden = true;
    loadMessage.textContent =
      error.response?.data?.message || "Could not load expenses.";
    loadMessage.hidden = false;
  }
};

document.addEventListener("DOMContentLoaded", () => {
  initializeCategorySuggestions();

  if (document.getElementById("expense-list")) {
    const pageSizeSelect = document.getElementById("expense-page-size");
    const savedPageSize = Number(
      localStorage.getItem(EXPENSE_PAGE_SIZE_STORAGE_KEY),
    );
    expensePageSize = EXPENSE_PAGE_SIZES.includes(savedPageSize)
      ? savedPageSize
      : 10;
    pageSizeSelect.value = String(expensePageSize);
    pageSizeSelect.addEventListener("change", () => {
      const selectedPageSize = Number(pageSizeSelect.value);
      if (!EXPENSE_PAGE_SIZES.includes(selectedPageSize)) {
        pageSizeSelect.value = String(expensePageSize);
        return;
      }

      expensePageSize = selectedPageSize;
      localStorage.setItem(
        EXPENSE_PAGE_SIZE_STORAGE_KEY,
        String(expensePageSize),
      );
      loadExpenses(1);
    });
    document
      .getElementById("expense-previous-page")
      .addEventListener("click", () => loadExpenses(currentExpensePage - 1));
    document
      .getElementById("expense-next-page")
      .addEventListener("click", () => loadExpenses(currentExpensePage + 1));
    loadExpenses();
  }
});
