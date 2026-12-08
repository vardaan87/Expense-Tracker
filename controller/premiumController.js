const sequelize = require("../config/database");
const Expense = require("../models/expenseModel");
const User = require("../models/userModel");

const getLeaderboard = async (req, res) => {
  try {
    const [users, expenseTotals] = await Promise.all([
      User.findAll({
        attributes: ["id", "name"],
        raw: true,
      }),
      Expense.findAll({
        attributes: [
          "userId",
          [sequelize.fn("SUM", sequelize.col("amount")), "totalExpense"],
        ],
        group: ["userId"],
        raw: true,
      }),
    ]);

    const totalsByUserId = new Map(
      expenseTotals.map(({ userId, totalExpense }) => [
        String(userId),
        Number(totalExpense),
      ]),
    );

    const leaderboard = users
      .map(({ id, name }) => ({
        name,
        totalExpense: totalsByUserId.get(String(id)) || 0,
      }))
      .sort(
        (a, b) =>
          b.totalExpense - a.totalExpense || a.name.localeCompare(b.name),
      );

    return res.status(200).json({ success: true, leaderboard });
  } catch (error) {
    console.error("Could not load Premium leaderboard:", error);
    return res.status(500).json({
      success: false,
      message: "Could not load leaderboard",
    });
  }
};

module.exports = { getLeaderboard };
