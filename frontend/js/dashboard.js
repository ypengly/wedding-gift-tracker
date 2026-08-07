(async function () {
  const session = Auth.requireRole("client");
  if (!session) return;
  Nav.render("dashboard");
  document.getElementById("eventSub").textContent = `Real-time overview for ${session.eventName}`;
  document.getElementById("addGuestLink").innerHTML = `${Icons.plus(16)} Add Guest`;

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str ?? "";
    return div.innerHTML;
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

      // Ensure all guests have a currency field
      const allGuests = guests.map(g => ({
        ...g,
        currency: g.currency || "USD"
      }));

      const total = allGuests.length;
      const male = allGuests.filter((g) => g.gender === "Male").length;
      const female = allGuests.filter((g) => g.gender === "Female").length;
      
      // Get totals in original currencies
      const sums = Currency.totals(allGuests);
      
      // Get total in USD (convert everything to USD)
      const totalUSD = Currency.totalInCurrency(allGuests, "USD");
      // Get total in KHR (convert everything to KHR)
      const totalKHR = Currency.totalInCurrency(allGuests, "KHR");

      document.getElementById("statGuests").textContent = total;
      document.getElementById("statMale").textContent = male;
      document.getElementById("statFemale").textContent = female;
      
      // Show USD total (all converted to USD)
      document.getElementById("statMoneyUsd").textContent = Currency.format(totalUSD, "USD");

      // Show KHR total (all converted to KHR)
      if (totalKHR > 0 || sums.KHR) {
        document.getElementById("statMoneyKhrCard").classList.remove("hidden");
        document.getElementById("statMoneyKhr").textContent = Currency.format(totalKHR, "KHR");
      }

      renderChart(male, female);

      const recent = [...allGuests].reverse().slice(0, 8);
      recentBody.innerHTML = recent.length
        ? recent
            .map(
              (g) => {
                // Show amount in original currency
                const originalAmount = Currency.format(g.amount, g.currency || "USD");
                
                // Show equivalent in other currency
                let otherCurrencyAmount = '';
                if (g.currency === "USD") {
                  const inKHR = Currency.convert(g.amount, "USD", "KHR");
                  otherCurrencyAmount = `<br><small style="color:#888;font-size:0.75em;">≈ ${Currency.format(inKHR, "KHR")}</small>`;
                } else if (g.currency === "KHR") {
                  const inUSD = Currency.convert(g.amount, "KHR", "USD");
                  otherCurrencyAmount = `<br><small style="color:#888;font-size:0.75em;">≈ ${Currency.format(inUSD, "USD")}</small>`;
                }
                
                return `<tr>
                  <td data-label="Name">${escapeHtml(g.name)}</td>
                  <td data-label="Gender"><span class="badge ${g.gender.toLowerCase()}">${escapeHtml(g.gender)}</span></td>
                  <td data-label="Amount" class="num">
                    ${originalAmount}
                    ${otherCurrencyAmount}
                  </td>
                  <td data-label="Date">${escapeHtml(g.date)}</td>
                </tr>`;
              }
            )
            .join("")
        : `<tr><td colspan="4" class="muted center">No guests yet.</td></tr>`;
    } catch (err) {
      recentBody.innerHTML = `<tr><td colspan="4" class="error-text center">${escapeHtml(err.message)}</td></tr>`;
    }
  }

  load();
})();