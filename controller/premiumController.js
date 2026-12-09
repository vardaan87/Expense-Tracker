const User = require("../models/userModel");

const getLeaderboard = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: ["name", "totalExpense"],
      raw: true,
    });

    const leaderboard = users
      .map(({ name, totalExpense }) => ({
        name,
        totalExpense: Number(totalExpense),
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
