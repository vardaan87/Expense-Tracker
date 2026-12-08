const leaderboardList = document.getElementById("leaderboard-list");
const leaderboardMessage = document.getElementById("leaderboard-message");
let hasLeaderboardAccess = false;

const loadLeaderboard = async () => {
  const token = localStorage.getItem("token");
  if (!token) {
    leaderboardList.textContent = "";
    leaderboardMessage.textContent = "Log in to view the Premium leaderboard.";
    return;
  }

  leaderboardMessage.textContent = "Loading leaderboard...";

  try {
    const response = await axios.get("/premium/leaderboard", {
      headers: { authorization: token },
    });
    const users = response.data.leaderboard;

    hasLeaderboardAccess = true;
    leaderboardList.textContent = "";
    if (users.length === 0) {
      leaderboardMessage.textContent = "No users to show yet.";
      return;
    }

    users.forEach((user, index) => {
      const item = document.createElement("li");
      const rank = document.createElement("span");
      const name = document.createElement("span");
      const total = document.createElement("span");

      rank.className = "leaderboard-rank";
      rank.textContent = `${index + 1}.`;
      name.className = "leaderboard-name";
      name.textContent = user.name;
      total.className = "leaderboard-total";
      total.textContent = `INR ${Number(user.totalExpense).toFixed(2)}`;

      item.append(rank, name, total);
      leaderboardList.append(item);
    });

    leaderboardMessage.textContent = "";
  } catch (error) {
    console.error("Could not load Premium leaderboard:", error);
    hasLeaderboardAccess = false;
    leaderboardList.textContent = "";
    leaderboardMessage.textContent =
      error.response?.status === 403
        ? "Premium membership is required to view the leaderboard."
        : error.response?.data?.message || "Could not load leaderboard.";
  }
};

window.addEventListener("premium-status-changed", loadLeaderboard);
window.addEventListener("expense-data-changed", () => {
  if (hasLeaderboardAccess) {
    loadLeaderboard();
  }
});
loadLeaderboard();
