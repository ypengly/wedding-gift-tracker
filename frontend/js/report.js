// report.js
(async function () {
  const session = Auth.requireRole("client");
  if (!session) return;
  Nav.render("report");

  document.getElementById("reportTitle").textContent = session.eventName || "Wedding Report";
  document.getElementById("reportSub").textContent =
    "Generated on " + new Date().toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });

  const printBtn = document.getElementById("printBtn");
  printBtn.innerHTML = `${Icons.print(17)} Export / Print PDF`;
  printBtn.addEventListener("click", () => window.print());

  document.getElementById("qrHeading").innerHTML = `${Icons.qr(18)} Quick Access QR Code`;

  // QR code to this dashboard, for quick access on another device.
  const qrTarget = window.location.origin + window.location.pathname.replace("report.html", "dashboard.html");
  document.getElementById("qrImg").src =
    "https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=" + encodeURIComponent(qrTarget);

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str ?? "";
    return div.innerHTML;
  }

  const fullBody = document.getElementById("fullBody");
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

    if (total > 0) {
      new Chart(document.getElementById("genderChart").getContext("2d"), {
        type: "pie",
        data: {
          labels: ["Male", "Female"],
          datasets: [{ data: [male, female], backgroundColor: ["#34618a", "#a4426a"], borderWidth: 0 }],
        },
        options: { 
          plugins: { 
            legend: { position: "bottom" } 
          },
          responsive: true,
          maintainAspectRatio: true
        },
      });
    }

    // Display each guest with their original currency and equivalent
    fullBody.innerHTML = allGuests.length
      ? allGuests
          .map(
            (g, i) => {
              // Show amount in original currency
              const originalAmount = Currency.format(g.amount, g.currency || "USD");
              
              // Show equivalent in other currency
              let otherCurrencyAmount = '';
              if (g.currency === "USD") {
                const inKHR = Currency.convert(g.amount, "USD", "KHR");
                otherCurrencyAmount = `<br><small style="color:#888;font-size:0.7em;">≈ ${Currency.format(inKHR, "KHR")}</small>`;
              } else if (g.currency === "KHR") {
                const inUSD = Currency.convert(g.amount, "KHR", "USD");
                otherCurrencyAmount = `<br><small style="color:#888;font-size:0.7em;">≈ ${Currency.format(inUSD, "USD")}</small>`;
              }
              
              return `<tr>
                <td data-label="#">${i + 1}</td>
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
      : `<tr><td colspan="5" class="muted center">No guests yet.</td></tr>`;
      
  } catch (err) {
    fullBody.innerHTML = `<tr><td colspan="5" class="error-text center">${escapeHtml(err.message)}</td></tr>`;
  }
})();