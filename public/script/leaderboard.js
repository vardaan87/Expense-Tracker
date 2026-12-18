const leaderboardList = document.getElementById("leaderboard-list");
const leaderboardMessage = document.getElementById("leaderboard-message");
const leaderboardPanel = document.getElementById("leaderboard-panel");
const leaderboardToggle = document.getElementById("leaderboard-toggle");
const leaderboardUpgrade = document.getElementById("leaderboard-upgrade");
let hasLeaderboardAccess = false;
let isLeaderboardOpen = false;

const loadLeaderboard = async () => {
  leaderboardList.textContent = "";
  leaderboardUpgrade.hidden = true;
  const token = localStorage.getItem("token");
  if (!token) {
    leaderboardMessage.textContent = "Log in to view the leaderboard.";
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
    hasLeaderboardAccess = false;
    leaderboardList.textContent = "";
    if (error.response?.status === 403) {
      leaderboardMessage.textContent =
        "The leaderboard is available to Premium members.";
      leaderboardUpgrade.hidden = false;
      return;
    }

    console.error("Could not load Premium leaderboard:", error);
    leaderboardMessage.textContent =
      error.response?.data?.message || "Could not load leaderboard.";
  }
};

leaderboardToggle.addEventListener("click", () => {
  isLeaderboardOpen = !isLeaderboardOpen;
  leaderboardPanel.hidden = !isLeaderboardOpen;
  leaderboardToggle.setAttribute("aria-expanded", String(isLeaderboardOpen));
  leaderboardToggle.textContent = isLeaderboardOpen
    ? "Hide leaderboard"
    : "View leaderboard";
  if (isLeaderboardOpen) {
    loadLeaderboard();
  }
});

leaderboardUpgrade.addEventListener("click", () => {
  document.getElementById("premium-trigger").click();
});

window.addEventListener("premium-status-changed", () => {
  if (isLeaderboardOpen) {
    loadLeaderboard();
  }
});
window.addEventListener("expense-data-changed", () => {
  if (isLeaderboardOpen && hasLeaderboardAccess) {
    loadLeaderboard();
  }
});
