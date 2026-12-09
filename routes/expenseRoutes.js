const express = require("express");
const {
  addExpense,
  getAllExpenses,
  deleteExpense,
  suggestCategory,
} = require("../controller/expenseController");
const authenticate = require("../middleware/authentication");

const router = express.Router();

router.post("/add", authenticate, addExpense);
router.post("/suggest-category", authenticate, suggestCategory);
router.get("/", authenticate, getAllExpenses);
router.delete("/delete/:id", authenticate, deleteExpense);

module.exports = router;
