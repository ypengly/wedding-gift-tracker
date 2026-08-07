/**
 * ===========================================================
 * Wedding Guest & Gift Management System — Apps Script Backend
 * ===========================================================
 */

const GUEST_SHEET_NAME = "Guests";
const USERS_SHEET_NAME = "Users";

function doGet(e) {
  try {
    const params = e.parameter;
    const action = params.action;
    checkApiKey(params.apiKey);

    if (action === "getGuests") {
      return jsonOk(getGuests(params.sheetId));
    }
    return jsonError("Unknown action for GET request.");
  } catch (err) {
    return jsonError(err.message);
  }
}

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    checkApiKey(body.apiKey);

    switch (body.action) {
      case "adminLogin":
        return jsonOk(adminLogin(body.username, body.password));
      case "clientLogin":
        return jsonOk(clientLogin(body.username, body.password));
      case "createUser":
        return jsonOk(createUser(body));
      case "getUsers":
        return jsonOk(getUsers());
      case "addGuest":
        return jsonOk(addGuest(body));
      case "editGuest":
        return jsonOk(editGuest(body));
      case "deleteGuest":
        return jsonOk(deleteGuest(body.sheetId, body.id));
      default:
        return jsonError("Unknown action for POST request.");
    }
  } catch (err) {
    return jsonError(err.message);
  }
}

/* ---------------------------------------------------------
   Auth helpers
   --------------------------------------------------------- */

function checkApiKey(key) {
  const expected =
    PropertiesService.getScriptProperties().getProperty("API_KEY");
  if (!expected || key !== expected) {
    throw new Error("Invalid or missing API key.");
  }
}

function adminLogin(username, password) {
  const props = PropertiesService.getScriptProperties();
  const validUser = props.getProperty("ADMIN_USERNAME");
  const validPass = props.getProperty("ADMIN_PASSWORD");
  if (username !== validUser || password !== validPass) {
    throw new Error("Incorrect admin username or password.");
  }
  return { username };
}

function clientLogin(username, password) {
  const sheet = getUsersSheet();
  const rows = sheet.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    const [rowUser, rowPass, eventName, sheetId] = rows[i];
    if (
      String(rowUser) === String(username) &&
      String(rowPass) === String(password)
    ) {
      return { eventName, sheetId };
    }
  }
  throw new Error("Incorrect username or password.");
}

/* ---------------------------------------------------------
   Admin: user (client) management
   --------------------------------------------------------- */

function getUsersSheet() {
  const masterId =
    PropertiesService.getScriptProperties().getProperty("MASTER_SHEET_ID");
  if (!masterId) throw new Error("MASTER_SHEET_ID script property is not set.");
  const ss = SpreadsheetApp.openById(masterId);
  const sheet = ss.getSheetByName(USERS_SHEET_NAME);
  if (!sheet) throw new Error('The master sheet needs a tab named "Users".');
  return sheet;
}

function createUser(body) {
  const { username, password, eventName, sheetId } = body;
  if (!username || !password || !eventName || !sheetId) {
    throw new Error(
      "username, password, eventName, and sheetId are all required.",
    );
  }

  const sheet = getUsersSheet();
  const rows = sheet.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) === String(username)) {
      throw new Error("That username already exists.");
    }
  }

  sheet.appendRow([
    username,
    password,
    eventName,
    sheetId,
    new Date().toLocaleDateString(),
  ]);
  return { created: true };
}

function getUsers() {
  const sheet = getUsersSheet();
  const rows = sheet.getDataRange().getValues();
  const users = [];
  for (let i = 1; i < rows.length; i++) {
    const [username, password, eventName, sheetId, createdDate] = rows[i];
    if (!username) continue;
    users.push({ username, eventName, sheetId, createdDate });
  }
  return users;
}

/* ---------------------------------------------------------
   Guest management (per-client sheet)
   --------------------------------------------------------- */

function getGuestSheet(sheetId) {
  if (!sheetId) throw new Error("sheetId is required.");
  const ss = SpreadsheetApp.openById(sheetId);
  let sheet = ss.getSheetByName(GUEST_SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(GUEST_SHEET_NAME);
    // IMPORTANT: Create with Currency column
    sheet.appendRow(["Name", "Gender", "Amount", "Currency", "Date", "Id"]);
  }
  return sheet;
}

const GUEST_CACHE_SECONDS = 45;

function guestCacheKey(sheetId) {
  return "guests_" + sheetId;
}

function invalidateGuestCache(sheetId) {
  CacheService.getScriptCache().remove(guestCacheKey(sheetId));
}

function getGuests(sheetId) {
  const cache = CacheService.getScriptCache();
  const key = guestCacheKey(sheetId);
  const cached = cache.get(key);
  if (cached) return JSON.parse(cached);

  const sheet = getGuestSheet(sheetId);
  const rows = sheet.getDataRange().getValues();
  const guests = [];

  // Get header to determine column positions
  const header = rows[0] || [];
  const nameIdx = header.indexOf("Name");
  const genderIdx = header.indexOf("Gender");
  const amountIdx = header.indexOf("Amount");
  const currencyIdx = header.indexOf("Currency");
  const dateIdx = header.indexOf("Date");
  const idIdx = header.indexOf("Id");

  // If Currency column doesn't exist, add it
  if (currencyIdx === -1) {
    // Add Currency column after Amount
    const insertPos = amountIdx + 1;
    sheet.insertColumnAfter(insertPos);
    sheet.getRange(1, insertPos + 1).setValue("Currency");
    // Refresh header
    const newHeader = sheet
      .getRange(1, 1, 1, sheet.getLastColumn())
      .getValues()[0];
    const newCurrencyIdx = newHeader.indexOf("Currency");
    // We'll handle this in the next request, for now just return existing data with default currency
  }

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (!row[0]) continue;

    // Get values using header indices
    const name = nameIdx !== -1 ? String(row[nameIdx] || "").trim() : "";
    const gender = genderIdx !== -1 ? String(row[genderIdx] || "Male") : "Male";
    const amount = amountIdx !== -1 ? parseFloat(row[amountIdx]) || 0 : 0;
    let currency = "USD";
    let date = "";
    let id = "";

    // If Currency column exists, use it
    if (currencyIdx !== -1 && row[currencyIdx]) {
      currency = String(row[currencyIdx]).toUpperCase();
    }

    if (dateIdx !== -1) {
      date = String(row[dateIdx] || new Date().toLocaleDateString());
    }

    if (idIdx !== -1) {
      id = String(row[idIdx] || "");
    }

    guests.push({
      name,
      gender,
      amount,
      currency,
      date,
      id: id || Utilities.getUuid(),
    });
  }

  try {
    cache.put(key, JSON.stringify(guests), GUEST_CACHE_SECONDS);
  } catch (e) {
    // Cache put can fail if payload is too large
  }

  return guests;
}

function validateGuestInput(name, gender, amount, currency) {
  if (!name || !String(name).trim()) throw new Error("Guest name is required.");
  if (gender !== "Male" && gender !== "Female")
    throw new Error("Gender must be Male or Female.");
  const amt = Number(amount);
  if (isNaN(amt) || amt <= 0)
    throw new Error("Amount must be a number greater than 0.");

  // Validate currency
  const validCurrencies = ["USD", "KHR"];
  const currencyCode = String(currency || "USD").toUpperCase();
  if (!validCurrencies.includes(currencyCode)) {
    throw new Error("Currency must be USD or KHR.");
  }

  // Validate KHR amounts are whole numbers
  if (currencyCode === "KHR" && !Number.isInteger(amt)) {
    throw new Error("Riel amounts must be whole numbers.");
  }

  return { amt, currency: currencyCode };
}

function addGuest(body) {
  const { sheetId, name, gender, amount, currency } = body;
  const validation = validateGuestInput(name, gender, amount, currency);
  const sheet = getGuestSheet(sheetId);
  const id = Utilities.getUuid();
  const date = new Date().toLocaleDateString();

  // Ensure Currency column exists
  const header = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  const currencyIdx = header.indexOf("Currency");

  if (currencyIdx === -1) {
    // Add Currency column after Amount
    const amountIdx = header.indexOf("Amount");
    const insertPos = amountIdx + 1;
    sheet.insertColumnAfter(insertPos);
    sheet.getRange(1, insertPos + 1).setValue("Currency");
  }

  // Append row with Currency
  sheet.appendRow([
    String(name).trim(),
    gender,
    validation.amt,
    validation.currency,
    date,
    id,
  ]);

  invalidateGuestCache(sheetId);
  return { added: true, id };
}

function findGuestRow(sheet, id) {
  const rows = sheet.getDataRange().getValues();
  const header = rows[0];
  const idIdx = header.indexOf("Id");

  if (idIdx === -1) {
    // If no Id column, use last column
    for (let i = 1; i < rows.length; i++) {
      const lastCol = rows[i].length - 1;
      if (String(rows[i][lastCol]) === String(id)) return i + 1;
    }
    return -1;
  }

  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][idIdx]) === String(id)) return i + 1;
  }
  return -1;
}

function editGuest(body) {
  const { sheetId, id, name, gender, amount, currency } = body;
  const validation = validateGuestInput(name, gender, amount, currency);
  const sheet = getGuestSheet(sheetId);
  const rowIndex = findGuestRow(sheet, id);
  if (rowIndex === -1) throw new Error("Guest not found.");

  // Get header to find column positions
  const header = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  const nameIdx = header.indexOf("Name");
  const genderIdx = header.indexOf("Gender");
  const amountIdx = header.indexOf("Amount");
  const currencyIdx = header.indexOf("Currency");
  const dateIdx = header.indexOf("Date");
  const idIdx = header.indexOf("Id");

  // Ensure Currency column exists
  if (currencyIdx === -1) {
    const insertPos = amountIdx + 1;
    sheet.insertColumnAfter(insertPos);
    sheet.getRange(1, insertPos + 1).setValue("Currency");
  }

  // Update the row
  sheet.getRange(rowIndex, nameIdx + 1).setValue(String(name).trim());
  sheet.getRange(rowIndex, genderIdx + 1).setValue(gender);
  sheet.getRange(rowIndex, amountIdx + 1).setValue(validation.amt);
  sheet.getRange(rowIndex, currencyIdx + 1).setValue(validation.currency);

  invalidateGuestCache(sheetId);
  return { updated: true };
}

function deleteGuest(sheetId, id) {
  const sheet = getGuestSheet(sheetId);
  const rowIndex = findGuestRow(sheet, id);
  if (rowIndex === -1) throw new Error("Guest not found.");
  sheet.deleteRow(rowIndex);
  invalidateGuestCache(sheetId);
  return { deleted: true };
}

/* ---------------------------------------------------------
   Response helpers
   --------------------------------------------------------- */

function jsonOk(data) {
  return ContentService.createTextOutput(
    JSON.stringify({ ok: true, data }),
  ).setMimeType(ContentService.MimeType.JSON);
}

function jsonError(message) {
  return ContentService.createTextOutput(
    JSON.stringify({ ok: false, error: message }),
  ).setMimeType(ContentService.MimeType.JSON);
}
