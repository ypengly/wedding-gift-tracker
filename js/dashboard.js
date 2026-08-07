(async function () {
  const session = Auth.requireRole("client");
  if (!session) return;
  Nav.render("dashboard");
  document.getElementById("eventSub").textContent = `Real-time overview for ${session.eventName}`;

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str ?? "";
    return div.innerHTML;
  }

  function formatMoney(n) {
    return "$" + Number(n).toLocaleString(undefined, { maximumFractionDigits: 2 });
  }

  let chartInstance = null;

  function renderChart(male, female) {
    const canvas = document.getElementById("genderChart");
    const noDataMsg = document.getElementById("noDataMsg");
    if (male === 0 && female === 0) {
      canvas.style.display = "none";
      noDataMsg.style.display = "block";
      return;
    }
    canvas.style.display = "block";
    noDataMsg.style.display = "none";

    if (chartInstance) chartInstance.destroy();
    chartInstance = new Chart(canvas.getContext("2d"), {
      type: "pie",
      data: {
        labels: ["Male", "Female"],
        datasets: [
          {
            data: [male, female],
            backgroundColor: ["#34618a", "#a4426a"],
            borderWidth: 0,
          },
        ],
      },
      options: {
        plugins: { legend: { position: "bottom" } },
      },
    });
  }

  async function load() {
    const recentBody = document.getElementById("recentBody");
    try {
      const guests = await Api.getGuests(session.sheetId);

      const total = guests.length;
      const male = guests.filter((g) => g.gender === "Male").length;
      const female = guests.filter((g) => g.gender === "Female").length;
      const money = guests.reduce((sum, g) => sum + Number(g.amount || 0), 0);

      document.getElementById("statGuests").textContent = total;
      document.getElementById("statMale").textContent = male;
      document.getElementById("statFemale").textContent = female;
      document.getElementById("statMoney").textContent = formatMoney(money);

      renderChart(male, female);

      const recent = [...guests].reverse().slice(0, 8);
      recentBody.innerHTML = recent.length
        ? recent
            .map(
              (g) => `<tr>
                <td>${escapeHtml(g.name)}</td>
                <td><span class="badge ${g.gender.toLowerCase()}">${escapeHtml(g.gender)}</span></td>
                <td>${formatMoney(g.amount)}</td>
                <td>${escapeHtml(g.date)}</td>
              </tr>`
            )
            .join("")
        : `<tr><td colspan="4" class="muted center">No guests yet.</td></tr>`;
    } catch (err) {
      recentBody.innerHTML = `<tr><td colspan="4" class="error-text center">${escapeHtml(err.message)}</td></tr>`;
    }
  }

  load();
})();
