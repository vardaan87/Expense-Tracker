const reportContent = document.getElementById("financial-report-content");
const reportAccessMessage = document.getElementById("report-access-message");
const reportAccessText = document.getElementById("report-access-text");
const reportUpgradeButton = document.getElementById("report-upgrade-button");
const reportDownloadButton = document.getElementById("report-download");
const reportDownloadStatus = document.getElementById("report-download-status");
const reportDataStatus = document.getElementById("report-data-status");
const reportRows = document.getElementById("financial-report-rows");
const reportEmptyMessage = document.getElementById("report-empty-message");
const reportPeriodLabel = document.getElementById("report-period-label");
const reportFilterButtons = document.querySelectorAll(".report-filter");

const reportCurrency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
});

const pdfCurrency = new Intl.NumberFormat("en-IN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

let reportEntries = [];
let reportPeriod = "all";
let isPremiumReportUser = false;
let reportDataLoaded = false;

function formatReportAmount(amount) {
  return reportCurrency.format(amount);
}

function formatPdfAmount(amount) {
  return `INR ${pdfCurrency.format(amount)}`;
}

function getReportTotals(entries) {
  const totals = { income: 0, expenses: 0 };

  entries.forEach(function (entry) {
    totals.income += entry.income;
    totals.expenses += entry.expense;
  });

  return totals;
}

function formatReportDate(date) {
  if (!date) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function createReportEntry(entry) {
  const dateValue = entry.date || entry.createdAt || entry.created_at;
  let date = null;

  if (dateValue) {
    const parsedDate = new Date(dateValue);
    if (!Number.isNaN(parsedDate.getTime())) {
      date = parsedDate;
    }
  }

  const isIncome = String(entry.type || "").toLowerCase() === "income";
  const amount = Number(entry.amount) || 0;
  let income = Number(entry.income);
  let expense = Number(entry.expense);

  if (entry.income === undefined || entry.income === null) {
    income = isIncome ? amount : 0;
  }
  if (entry.expense === undefined || entry.expense === null) {
    expense = isIncome ? 0 : amount;
  }
  if (Number.isNaN(income)) {
    income = 0;
  }
  if (Number.isNaN(expense)) {
    expense = 0;
  }

  return {
    date: date,
    description: String(entry.description || "—"),
    category: String(entry.category || "—"),
    income: income,
    expense: expense,
  };
}

function getSelectedPeriodEntries() {
  if (reportPeriod === "all") {
    return reportEntries;
  }

  const start = new Date();
  start.setHours(0, 0, 0, 0);
  let end;

  if (reportPeriod === "daily") {
    end = new Date(start);
    end.setDate(end.getDate() + 1);
  } else if (reportPeriod === "weekly") {
    const daysSinceMonday = (start.getDay() + 6) % 7;
    start.setDate(start.getDate() - daysSinceMonday);
    end = new Date(start);
    end.setDate(end.getDate() + 7);
  } else {
    start.setDate(1);
    end = new Date(start.getFullYear(), start.getMonth() + 1, 1);
  }

  return reportEntries.filter(function (entry) {
    return entry.date && entry.date >= start && entry.date < end;
  });
}

function updatePeriodLabel() {
  if (reportPeriod === "daily") {
    reportPeriodLabel.textContent = "Today";
  } else if (reportPeriod === "weekly") {
    reportPeriodLabel.textContent = "This week";
  } else if (reportPeriod === "monthly") {
    reportPeriodLabel.textContent = new Intl.DateTimeFormat("en-IN", {
      month: "long",
      year: "numeric",
    }).format(new Date());
  } else {
    reportPeriodLabel.textContent = "All time";
  }
}

function renderFinancialReport() {
  if (!isPremiumReportUser || !reportDataLoaded) {
    return;
  }

  const entries = getSelectedPeriodEntries().slice();
  entries.sort(function (first, second) {
    const firstDate = first.date ? first.date.getTime() : 0;
    const secondDate = second.date ? second.date.getTime() : 0;
    return secondDate - firstDate;
  });

  const totals = getReportTotals(entries);
  reportRows.textContent = "";

  entries.forEach(function (entry) {
    const row = document.createElement("tr");
    const values = [
      formatReportDate(entry.date),
      entry.description,
      entry.category,
      entry.income ? formatReportAmount(entry.income) : "—",
      entry.expense ? formatReportAmount(entry.expense) : "—",
    ];

    values.forEach(function (value, index) {
      const cell = document.createElement("td");
      cell.textContent = value;

      if (index > 2) {
        cell.className = "report-number";
      }

      row.append(cell);
    });

    reportRows.append(row);
  });

  document.getElementById("report-total-income").textContent =
    formatReportAmount(totals.income);
  document.getElementById("report-total-expenses").textContent =
    formatReportAmount(totals.expenses);
  document.getElementById("report-total-savings").textContent =
    formatReportAmount(totals.income - totals.expenses);
  document.getElementById("report-table-income").textContent =
    formatReportAmount(totals.income);
  document.getElementById("report-table-expenses").textContent =
    formatReportAmount(totals.expenses);

  reportEmptyMessage.hidden = entries.length > 0;
  updatePeriodLabel();
}

function updatePremiumReportAccess(event) {
  isPremiumReportUser = event.detail === true;
  reportAccessMessage.hidden = isPremiumReportUser;
  reportContent.hidden = !isPremiumReportUser;
  reportDownloadButton.disabled = !isPremiumReportUser || !reportDataLoaded;
  reportUpgradeButton.hidden = isPremiumReportUser;

  reportFilterButtons.forEach(function (button) {
    button.disabled = !isPremiumReportUser;
  });

  if (isPremiumReportUser) {
    loadReportData();
  } else {
    reportAccessText.textContent =
      "Premium membership is required to view and download financial reports.";
  }
}

async function loadReportData() {
  reportDataStatus.textContent = "Loading report data...";
  reportDataStatus.hidden = false;

  try {
    const response = await axios.get("/expense", {
      headers: { authorization: localStorage.getItem("token") },
    });

    reportEntries = response.data.expenses.map(createReportEntry);
    reportDataLoaded = true;
    reportDownloadButton.disabled = false;
    reportDataStatus.hidden = true;
    renderFinancialReport();
  } catch (error) {
    console.error("Could not load report data:", error);
    reportDataStatus.textContent = "Could not load report data. Please try again.";
  }
}

function downloadFinancialReport() {
  if (!isPremiumReportUser) {
    return;
  }

  reportDownloadStatus.hidden = true;

  if (!window.jspdf || !window.jspdf.jsPDF) {
    reportDownloadStatus.textContent =
      "PDF download is unavailable. Refresh the page and try again.";
    reportDownloadStatus.hidden = false;
    return;
  }

  try {
    const entries = getSelectedPeriodEntries().slice();
    entries.sort(function (first, second) {
      const firstDate = first.date ? first.date.getTime() : 0;
      const secondDate = second.date ? second.date.getTime() : 0;
      return secondDate - firstDate;
    });

    const totals = getReportTotals(entries);
    const pdf = new window.jspdf.jsPDF({
      orientation: "landscape",
      unit: "mm",
      format: "a4",
    });
    const detailRows = [];

    entries.forEach(function (entry) {
      detailRows.push([
        formatReportDate(entry.date),
        entry.description,
        entry.category,
        entry.income ? formatPdfAmount(entry.income) : "-",
        entry.expense ? formatPdfAmount(entry.expense) : "-",
      ]);
    });

    pdf.setFontSize(18);
    pdf.text("Income & Expense Report", 14, 16);
    pdf.autoTable({
      startY: 22,
      margin: { left: 14, right: 14 },
      head: [["Period", "Income", "Expenses", "Net savings"]],
      body: [[
        reportPeriodLabel.textContent,
        formatPdfAmount(totals.income),
        formatPdfAmount(totals.expenses),
        formatPdfAmount(totals.income - totals.expenses),
      ]],
      tableWidth: "auto",
      theme: "grid",
      styles: { fontSize: 9, cellPadding: 3 },
      headStyles: { fillColor: [20, 143, 152], textColor: [255, 255, 255] },
      columnStyles: {
        1: { halign: "right" },
        2: { halign: "right" },
        3: { halign: "right" },
      },
    });
    pdf.autoTable({
      startY: pdf.lastAutoTable.finalY + 8,
      margin: { left: 14, right: 14 },
      head: [["Date", "Description", "Category", "Income", "Expense"]],
      body: detailRows,
      foot: [[
        "Period totals",
        "",
        "",
        formatPdfAmount(totals.income),
        formatPdfAmount(totals.expenses),
      ]],
      tableWidth: "auto",
      theme: "grid",
      styles: { fontSize: 9, cellPadding: 3, overflow: "linebreak" },
      headStyles: { fillColor: [20, 143, 152], textColor: [255, 255, 255] },
      footStyles: { fillColor: [217, 240, 237], textColor: [40, 124, 89] },
      alternateRowStyles: { fillColor: [238, 248, 247] },
      columnStyles: {
        3: { halign: "right" },
        4: { halign: "right" },
      },
    });

    const today = new Date().toISOString().slice(0, 10);
    pdf.save(`financial-report-${reportPeriod}-${today}.pdf`);
  } catch (error) {
    console.error("Could not create the financial report PDF:", error);
    reportDownloadStatus.textContent =
      "Could not create the PDF report. Please try again.";
    reportDownloadStatus.hidden = false;
  }
}

reportFilterButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    reportPeriod = button.dataset.period;

    reportFilterButtons.forEach(function (filterButton) {
      const isSelected = filterButton === button;
      filterButton.classList.toggle("is-selected", isSelected);
      filterButton.setAttribute("aria-pressed", String(isSelected));
    });

    renderFinancialReport();
  });
});

reportUpgradeButton.addEventListener("click", function () {
  document.getElementById("premium-trigger").click();
});

reportDownloadButton.addEventListener("click", downloadFinancialReport);
window.addEventListener("premium-status-loaded", updatePremiumReportAccess);
document.getElementById("report-logout-button").addEventListener("click", function () {
  localStorage.removeItem("token");
  window.location.href = "/";
});
