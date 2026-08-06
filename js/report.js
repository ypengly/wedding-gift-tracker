(async function () {
  const session = Auth.requireRole("client");
  if (!session) return;
  Nav.render("report");

  document.getElementById("reportTitle").textContent = session.eventName || "Wedding Report";
  document.getElementById("reportSub").textContent =
    "Generated on " + new Date().toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });

  document.getElementById("printBtn").addEventListener("click", () => window.print());

  // QR code to this dashboard, for quick access on another device.
  const qrTarget = window.location.origin + window.location.pathname.replace("report.html", "dashboard.html");
  document.getElementById("qrImg").src =
    "https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=" + encodeURIComponent(qrTarget);

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str ?? "";
    return div.innerHTML;
  }
  function formatMoney(n) {
    return "$" + Number(n).toLocaleString(undefined, { maximumFractionDigits: 2 });
  }

  const fullBody = document.getElementById("fullBody");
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

    if (total > 0) {
      new Chart(document.getElementById("genderChart").getContext("2d"), {
        type: "pie",
        data: {
          labels: ["Male", "Female"],
          datasets: [{ data: [male, female], backgroundColor: ["#34618a", "#a4426a"], borderWidth: 0 }],
        },
        options: { plugins: { legend: { position: "bottom" } } },
      });
    }

    fullBody.innerHTML = guests.length
      ? guests
          .map(
            (g, i) => `<tr>
              <td>${i + 1}</td>
              <td>${escapeHtml(g.name)}</td>
              <td><span class="badge ${g.gender.toLowerCase()}">${escapeHtml(g.gender)}</span></td>
              <td>${formatMoney(g.amount)}</td>
              <td>${escapeHtml(g.date)}</td>
            </tr>`
          )
          .join("")
      : `<tr><td colspan="5" class="muted center">No guests yet.</td></tr>`;
  } catch (err) {
    fullBody.innerHTML = `<tr><td colspan="5" class="error-text center">${escapeHtml(err.message)}</td></tr>`;
  }
})();
