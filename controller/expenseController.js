const jwt = require("jsonwebtoken");
const Expense = require("../models/expenseModel");

const addExpense = async (req, res) => {
  try {
    const { amount, description, category } = req.body;

    if (!amount || !description || !category) {
      return res.status(400).json({
        success: false,
        message: "Amount, description, and category are required",
      });
    }

    const decoded = req.user;
    const userId = decoded.id;

    const expense = {
      amount,
      description,
      category,
      userId,
    };

    await Expense.create(expense);
    return res.status(201).json({ success: true, message: "Expense added" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

const getAllExpenses = async (req, res) => {
  try {
    const decoded = req.user;
    const userId = decoded.id;

    const expenses = await Expense.findAll({
      where: { userId },
      order: [["createdAt", "DESC"]],
    });

    return res.status(200).json({ success: true, expenses });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ success: false, message: "Failed to fetch expenses" });
  }
};

const deleteExpense = async (req, res) => {
  try {
    const { id } = req.params;

    const decoded = req.user;

    if (!decoded || typeof decoded !== "object" || !decoded.id) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid authentication token" });
    }

    const deletedCount = await Expense.destroy({
      where: { id, userId: decoded.id },
    });

    if (deletedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Expense not found",
      });
    }
    return res.status(200).json({
      success: true,
      message: "Expense deleted",
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete expense",
    });
  }
};

module.exports = { addExpense, getAllExpenses, deleteExpense };
