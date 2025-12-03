let expenses = JSON.parse(localStorage.getItem("expenses")) || [];
const tableBody = document.getElementById("expenseTableBody");
const contrastToggle = document.getElementById("contrastToggle");
let chart;

// Handle form submit
document.getElementById("expenseForm").addEventListener("submit", function (e) {
    e.preventDefault();

    const expense = {
        id: Date.now(),
        description: document.getElementById("description").value.trim(),
        amount: Number(document.getElementById("amount").value),
        date: document.getElementById("date").value
    };

    if (!expense.description || !expense.amount || !expense.date) return;

    expenses.push(expense);
    localStorage.setItem("expenses", JSON.stringify(expenses));

    renderTable();
    this.reset();
    showNotification("✔ Expense Added!", "success");
});

// Render table
function renderTable() {
    tableBody.innerHTML = "";

    expenses.forEach(exp => {
        tableBody.innerHTML += `
        <tr>
            <td>📝 ${exp.description}</td>
            <td style="text-align:center;"><strong>₹${exp.amount.toFixed(2)}</strong></td>
            <td style="text-align:center;">📅 ${exp.date}</td>
            <td style="text-align:center;">
                <button onclick="deleteExpense(${exp.id})" class="btn btn-danger btn-sm">🗑</button>
            </td>
        </tr>`;
    });

    updateChart();
}

// Delete expense
function deleteExpense(id) {
    expenses = expenses.filter(e => e.id !== id);
    localStorage.setItem("expenses", JSON.stringify(expenses));
    renderTable();
    showNotification("❌ Expense Removed!", "danger");
}

// Export to Excel (center + readable date fix)
document.getElementById("downloadCSV").addEventListener("click", () => {
    let formatted = expenses.map(item => ({
        Description: item.description,
        Amount: item.amount,
        Date: new Date(item.date) // ensures real Excel date
    }));

    let ws = XLSX.utils.json_to_sheet(formatted);

    // Auto width + center alignment
    ws['!cols'] = [
        { wch: 30 },
        { wch: 18 },
        { wch: 18 }
    ];

    Object.keys(ws).forEach(cell => {
        if (!cell.startsWith("!")) {
            ws[cell].s = {
                alignment: { horizontal: "center", vertical: "center" }
            };
        }
        if (cell.startsWith("C") && cell !== "C1") {
            ws[cell].z = "dd-mm-yyyy"; // readable date format
        }
    });

    let wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Expenses");
    XLSX.writeFile(wb, "Expense_Report.xlsx");
});

// BAR CHART (your original logic, only color adjusts for high contrast)
function updateChart() {
    const ctx = document.getElementById("chart").getContext("2d");
    if (chart) chart.destroy();

    const labels = expenses.map(e => e.date);
    const values = expenses.map(e => e.amount);

    const isContrast = document.body.classList.contains("high-contrast");
    const barColor = isContrast
        ? "#00eaff"   // neon cyan in high contrast
        : [
            "rgba(141, 171, 190, 0.85)",
            // "rgba(102, 102, 255, 0.85)",
            // "rgba(153, 51, 255, 0.85)",
            // "rgba(255, 102, 204, 0.85)",
        ];

    chart = new Chart(ctx, {
        type: "bar",
        data: {
            labels,
            datasets: [{
                label: "₹ Expense Trend",
                data: values,
                backgroundColor: barColor,
                borderWidth: 2
            }]
        },
        options: {
            plugins: { 
                legend: { labels: { color: isContrast ? "#00eaff" : "white" } } 
            },
            scales: {
                x: { ticks: { color: isContrast ? "#00eaff" : "white" } },
                y: { ticks: { color: isContrast ? "#00eaff" : "white" } }
            }
        }
    });
}

// Toggle contrast mode
contrastToggle.addEventListener("click", () => {
    document.body.classList.toggle("high-contrast");
    updateChart();
});

// Notification UI
function showNotification(message, type) {
    const notif = document.createElement("div");
    notif.className = `alert alert-${type} text-center fw-semibold`;
    notif.innerText = message;
    document.body.prepend(notif);
    setTimeout(() => notif.remove(), 1800);
}

renderTable();
