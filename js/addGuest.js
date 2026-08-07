(function () {
  const session = Auth.requireRole("client");
  if (!session) return;
  Nav.render("add-guest");

  const form = document.getElementById("guestForm");
  const nameInput = document.getElementById("name");
  const genderInput = document.getElementById("gender");
  const amountInput = document.getElementById("amount");
  const editIdInput = document.getElementById("editId");
  const formError = document.getElementById("formError");
  const submitBtn = document.getElementById("submitBtn");
  const cancelEditBtn = document.getElementById("cancelEditBtn");
  const guestBody = document.getElementById("guestBody");
  const searchBox = document.getElementById("searchBox");

  let allGuests = [];

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str ?? "";
    return div.innerHTML;
  }
  function formatMoney(n) {
    return "$" + Number(n).toLocaleString(undefined, { maximumFractionDigits: 2 });
  }

  function renderTable(guests) {
    if (!guests.length) {
      guestBody.innerHTML = `<tr><td colspan="5" class="muted center">No guests found.</td></tr>`;
      return;
    }
    guestBody.innerHTML = [...guests]
      .reverse()
      .map(
        (g) => `<tr>
          <td>${escapeHtml(g.name)}</td>
          <td><span class="badge ${g.gender.toLowerCase()}">${escapeHtml(g.gender)}</span></td>
          <td>${formatMoney(g.amount)}</td>
          <td>${escapeHtml(g.date)}</td>
          <td class="no-print">
            <button class="btn ghost small" data-edit="${g.id}">Edit</button>
            <button class="btn danger small" data-delete="${g.id}">Delete</button>
          </td>
        </tr>`
      )
      .join("");
  }

  async function loadGuests() {
    guestBody.innerHTML = `<tr><td colspan="5" class="muted center">Loading...</td></tr>`;
    try {
      allGuests = await Api.getGuests(session.sheetId);
      renderTable(allGuests);
    } catch (err) {
      guestBody.innerHTML = `<tr><td colspan="5" class="error-text center">${escapeHtml(err.message)}</td></tr>`;
    }
  }

  searchBox.addEventListener("input", () => {
    renderTable(matchesSearch(allGuests));
  });

  function resetForm() {
    form.reset();
    editIdInput.value = "";
    submitBtn.textContent = "Save Guest";
    cancelEditBtn.style.display = "none";
  }

  cancelEditBtn.addEventListener("click", resetForm);

  guestBody.addEventListener("click", async (e) => {
    const editId = e.target.getAttribute("data-edit");
    const deleteId = e.target.getAttribute("data-delete");

    if (editId) {
      const guest = allGuests.find((g) => String(g.id) === editId);
      if (!guest) return;
      nameInput.value = guest.name;
      genderInput.value = guest.gender;
      amountInput.value = guest.amount;
      editIdInput.value = guest.id;
      submitBtn.textContent = "Update Guest";
      cancelEditBtn.style.display = "inline-flex";
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    if (deleteId) {
      if (!confirm("Delete this guest? This cannot be undone.")) return;

      // Optimistic update: remove it from the screen immediately, then
      // confirm with the server. If the server call fails, put it back.
      const removedIndex = allGuests.findIndex((g) => String(g.id) === deleteId);
      const removed = allGuests[removedIndex];
      allGuests.splice(removedIndex, 1);
      renderTable(matchesSearch(allGuests));

      try {
        await Api.deleteGuest(session.sheetId, deleteId);
      } catch (err) {
        allGuests.splice(removedIndex, 0, removed); // revert
        renderTable(matchesSearch(allGuests));
        alert(err.message);
      }
    }
  });

  function matchesSearch(guests) {
    const q = searchBox.value.trim().toLowerCase();
    return !q ? guests : guests.filter((g) => g.name.toLowerCase().includes(q));
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    formError.textContent = "";

    const name = nameInput.value.trim();
    const gender = genderInput.value;
    const amount = parseFloat(amountInput.value);

    if (!name) {
      formError.textContent = "Guest name is required.";
      return;
    }
    if (isNaN(amount) || amount <= 0) {
      formError.textContent = "Amount must be a number greater than 0.";
      return;
    }

    submitBtn.disabled = true;
    const originalLabel = submitBtn.textContent;
    submitBtn.textContent = "Saving...";

    try {
      const editId = editIdInput.value;
      if (editId) {
        await Api.editGuest(session.sheetId, editId, { name, gender, amount });
        // Optimistic update: patch the row locally instead of refetching
        // the whole list from Apps Script.
        const idx = allGuests.findIndex((g) => String(g.id) === editId);
        if (idx !== -1) allGuests[idx] = { ...allGuests[idx], name, gender, amount };
      } else {
        const result = await Api.addGuest(session.sheetId, { name, gender, amount });
        allGuests.push({
          id: result.id,
          name,
          gender,
          amount,
          date: new Date().toLocaleDateString(),
        });
      }
      resetForm();
      renderTable(matchesSearch(allGuests));
    } catch (err) {
      formError.textContent = err.message;
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalLabel;
    }
  });

  loadGuests();
})();
