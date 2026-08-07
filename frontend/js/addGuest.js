// addGuest.js
(function () {
  const session = Auth.requireRole("client");
  if (!session) return;
  Nav.render("add-guest");

  const form = document.getElementById("guestForm");
  const nameInput = document.getElementById("name");
  const genderInput = document.getElementById("gender");
  const amountInput = document.getElementById("amount");
  const currencyInput = document.getElementById("currency");
  const currencySelect = document.getElementById("currencySelect");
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

  // ---- Currency toggle (Dollar / Riel) ----
  function renderCurrencySelect() {
    currencySelect.innerHTML = Currency.list()
      .map(
        (c) =>
          `<button type="button" data-currency="${c.code}" class="${c.code === currencyInput.value ? "active" : ""}">${c.short}</button>`
      )
      .join("");
  }
  
  currencySelect.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-currency]");
    if (!btn) return;
    currencyInput.value = btn.getAttribute("data-currency");
    renderCurrencySelect();
    
    // Update placeholder based on currency
    if (currencyInput.value === "KHR") {
      amountInput.placeholder = "Enter whole number";
      amountInput.step = "1";
    } else {
      amountInput.placeholder = "0.00";
      amountInput.step = "0.01";
    }
    
    // Clear any validation errors when currency changes
    formError.textContent = "";
    // Clear the amount field
    amountInput.value = "";
    amountInput.classList.remove("invalid");
  });
  
  // Initialize currency select
  renderCurrencySelect();

  function renderTable(guests) {
    if (!guests.length) {
      guestBody.innerHTML = `<tr><td colspan="5" class="muted center">No guests found.</td></tr>`;
      return;
    }
    guestBody.innerHTML = [...guests]
      .reverse()
      .map(
        (g) => {
          // Ensure currency is properly set
          const currency = g.currency || "USD";
          const amount = Currency.format(g.amount, currency);
          
          // Show equivalent in other currency for reference
          let otherCurrency = '';
          if (currency === "USD") {
            const inKHR = Currency.convert(g.amount, "USD", "KHR");
            otherCurrency = `<br><small style="color:#888;font-size:0.7em;">≈ ${Currency.format(inKHR, "KHR")}</small>`;
          } else if (currency === "KHR") {
            const inUSD = Currency.convert(g.amount, "KHR", "USD");
            otherCurrency = `<br><small style="color:#888;font-size:0.7em;">≈ ${Currency.format(inUSD, "USD")}</small>`;
          }
          
          return `<tr>
            <td data-label="Name">${escapeHtml(g.name)}</td>
            <td data-label="Gender"><span class="badge ${g.gender.toLowerCase()}">${escapeHtml(g.gender)}</span></td>
            <td data-label="Amount" class="num">
              ${amount}
              ${otherCurrency}
            </td>
            <td data-label="Date">${escapeHtml(g.date)}</td>
            <td class="no-print row-actions-cell">
              <div class="row-actions">
                <button class="icon-btn" data-edit="${g.id}" title="Edit" aria-label="Edit ${escapeHtml(g.name)}">${Icons.edit(16)}</button>
                <button class="icon-btn" data-delete="${g.id}" title="Delete" aria-label="Delete ${escapeHtml(g.name)}">${Icons.trash(16)}</button>
              </div>
            </td>
          </tr>`;
        }
      )
      .join("");
  }

  async function loadGuests() {
    guestBody.innerHTML = `<tr><td colspan="5" class="muted center">Loading...</td></tr>`;
    try {
      const rawGuests = await Api.getGuests(session.sheetId);
      console.log('Raw guests from API:', rawGuests); // Debug: check what API returns
      
      // Ensure all guests have a currency field and proper data types
      allGuests = rawGuests.map(g => ({
        id: g.id || g._id || '',
        name: g.name || '',
        gender: g.gender || 'Male',
        amount: parseFloat(g.amount) || 0,
        currency: Currency.normalize(g.currency || 'USD'),
        date: g.date || new Date().toLocaleDateString()
      }));
      
      console.log('Processed guests:', allGuests); // Debug: check processed data
      renderTable(allGuests);
    } catch (err) {
      console.error('Error loading guests:', err);
      guestBody.innerHTML = `<tr><td colspan="5" class="error-text center">${escapeHtml(err.message)}</td></tr>`;
    }
  }

  searchBox.addEventListener("input", () => {
    renderTable(matchesSearch(allGuests));
  });

  function resetForm() {
    form.reset();
    editIdInput.value = "";
    currencyInput.value = "USD";
    renderCurrencySelect();
    amountInput.placeholder = "0.00";
    amountInput.value = "";
    submitBtn.textContent = "Save Guest";
    cancelEditBtn.style.display = "none";
    formError.textContent = "";
    amountInput.classList.remove("invalid");
  }

  cancelEditBtn.addEventListener("click", resetForm);

  guestBody.addEventListener("click", async (e) => {
    const editBtn = e.target.closest("[data-edit]");
    const deleteBtn = e.target.closest("[data-delete]");
    const editId = editBtn && editBtn.getAttribute("data-edit");
    const deleteId = deleteBtn && deleteBtn.getAttribute("data-delete");

    if (editId) {
      const guest = allGuests.find((g) => String(g.id) === editId);
      if (!guest) return;
      nameInput.value = guest.name;
      genderInput.value = guest.gender;
      amountInput.value = guest.amount;
      currencyInput.value = Currency.normalize(guest.currency || "USD");
      renderCurrencySelect();
      
      // Set appropriate placeholder
      if (currencyInput.value === "KHR") {
        amountInput.placeholder = "Enter whole number";
      } else {
        amountInput.placeholder = "0.00";
      }
      
      editIdInput.value = guest.id;
      submitBtn.textContent = "Update Guest";
      cancelEditBtn.style.display = "inline-flex";
      formError.textContent = "";
      amountInput.classList.remove("invalid");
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

  // Validate amount input
  function validateAmount(value, currency) {
    // Remove any non-numeric characters except decimal point
    const cleaned = value.replace(/[^\d.]/g, '');
    
    if (!cleaned) {
      return { valid: false, message: "Please enter an amount." };
    }
    
    const num = parseFloat(cleaned);
    if (isNaN(num) || num <= 0) {
      return { valid: false, message: "Amount must be greater than 0." };
    }
    
    if (currency === "KHR") {
      if (!Number.isInteger(num)) {
        return { valid: false, message: "Riel amounts must be whole numbers." };
      }
      if (cleaned.includes('.')) {
        return { valid: false, message: "Riel amounts cannot have decimals." };
      }
    } else {
      // USD - max 2 decimal places
      const decimalParts = cleaned.split('.');
      if (decimalParts.length > 2) {
        return { valid: false, message: "Invalid number format." };
      }
      if (decimalParts.length === 2 && decimalParts[1].length > 2) {
        return { valid: false, message: "USD amounts can have at most 2 decimal places." };
      }
    }
    
    return { valid: true, value: cleaned };
  }

  // Real-time validation feedback
  amountInput.addEventListener("input", function() {
    formError.textContent = "";
    this.classList.remove("invalid");
    
    const currency = Currency.normalize(currencyInput.value || "USD");
    const result = validateAmount(this.value, currency);
    
    if (this.value && !result.valid) {
      formError.textContent = result.message;
      this.classList.add("invalid");
    }
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    formError.textContent = "";

    const name = nameInput.value.trim();
    const gender = genderInput.value;
    const amountValue = amountInput.value.trim();
    const currency = Currency.normalize(currencyInput.value || "USD");

    // Validate name
    if (!name) {
      formError.textContent = "Guest name is required.";
      nameInput.focus();
      return;
    }

    // Validate amount
    if (!amountValue) {
      formError.textContent = "Please enter an amount.";
      amountInput.focus();
      return;
    }

    const validation = validateAmount(amountValue, currency);
    if (!validation.valid) {
      formError.textContent = validation.message;
      amountInput.focus();
      return;
    }

    const amount = parseFloat(validation.value);

    submitBtn.disabled = true;
    const originalLabel = submitBtn.textContent;
    submitBtn.textContent = "Saving...";

    try {
      const editId = editIdInput.value;
      const guestData = { name, gender, amount, currency };
      
      console.log('Saving guest data:', guestData); // Debug: check what's being saved
      
      if (editId) {
        await Api.editGuest(session.sheetId, editId, guestData);
        // Optimistic update: patch the row locally instead of refetching
        const idx = allGuests.findIndex((g) => String(g.id) === editId);
        if (idx !== -1) {
          allGuests[idx] = { 
            ...allGuests[idx], 
            name, 
            gender, 
            amount, 
            currency,
            date: allGuests[idx].date || new Date().toLocaleDateString()
          };
        }
      } else {
        const result = await Api.addGuest(session.sheetId, guestData);
        allGuests.push({
          id: result.id || result._id || Date.now().toString(),
          name,
          gender,
          amount,
          currency,
          date: new Date().toLocaleDateString(),
        });
      }
      resetForm();
      renderTable(matchesSearch(allGuests));
    } catch (err) {
      console.error('Error saving guest:', err);
      formError.textContent = err.message || "Failed to save guest. Please try again.";
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalLabel;
    }
  });

  loadGuests();
})();