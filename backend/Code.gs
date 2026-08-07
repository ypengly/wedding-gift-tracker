/**
 * ===========================================================
 * Wedding Guest & Gift Management System — Apps Script Backend
 * ===========================================================
 *
 * This single script serves as the API for the whole app.
 *
 * ONE-TIME SETUP
 * 1. Create a Google Sheet to act as the "master" database for
 *    admin/client accounts. Add a tab named exactly "Users"
 *    with header row: Username | Password | EventName | SheetId | CreatedDate
 * 2. In this Apps Script project, open Project Settings > Script
 *    Properties and add:
 *      MASTER_SHEET_ID    = the ID of the sheet from step 1
 *      API_KEY            = any long random string you choose
 *      ADMIN_USERNAME     = the admin login username
 *      ADMIN_PASSWORD     = the admin login password
 * 3. Deploy > New deployment > type "Web app".
 *      Execute as: Me
 *      Who has access: Anyone
 *    Copy the Web App URL into frontend/js/config.js (API_URL),
 *    and copy your API_KEY into config.js (API_KEY) too.
 *
 * PER-CLIENT GUEST SHEETS
 * Each client's own Google Sheet (the one whose ID they give the
 * admin) needs a tab named exactly "Guests" with header row:
 *   Name | Gender | Amount | Date | Id
 * The script creates this tab automatically the first time a
 * guest is added if it does not already exist.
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
    sheet.appendRow(["Name", "Gender", "Amount", "Date", "Id"]);
  }
  return sheet;
}

const GUEST_CACHE_SECONDS = 45; // short TTL keeps data effectively real-time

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
  for (let i = 1; i < rows.length; i++) {
    const [name, gender, amount, date, id] = rows[i];
    if (!name) continue;
    guests.push({ name, gender, amount, date, id: String(id) });
  }

  // Cache is small (well under the 100KB per-key limit for normal guest
  // lists); if a wedding sheet gets huge, this simply falls back to a
  // direct sheet read, so it always stays correct either way.
  try {
    cache.put(key, JSON.stringify(guests), GUEST_CACHE_SECONDS);
  } catch (e) {
    // Cache put can fail if the payload is too large — safe to ignore.
  }

  return guests;
}

function validateGuestInput(name, gender, amount) {
  if (!name || !String(name).trim()) throw new Error("Guest name is required.");
  if (gender !== "Male" && gender !== "Female")
    throw new Error("Gender must be Male or Female.");
  const amt = Number(amount);
  if (isNaN(amt) || amt <= 0)
    throw new Error("Amount must be a number greater than 0.");
  return amt;
}

function addGuest(body) {
  const { sheetId, name, gender, amount } = body;
  const amt = validateGuestInput(name, gender, amount);
  const sheet = getGuestSheet(sheetId);
  const id = Utilities.getUuid();
  const date = new Date().toLocaleDateString();
  sheet.appendRow([String(name).trim(), gender, amt, date, id]);
  invalidateGuestCache(sheetId);
  return { added: true, id };
}

function findGuestRow(sheet, id) {
  const rows = sheet.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][4]) === String(id)) return i + 1; // 1-indexed sheet row
  }
  return -1;
}

function editGuest(body) {
  const { sheetId, id, name, gender, amount } = body;
  const amt = validateGuestInput(name, gender, amount);
  const sheet = getGuestSheet(sheetId);
  const rowIndex = findGuestRow(sheet, id);
  if (rowIndex === -1) throw new Error("Guest not found.");
  sheet
    .getRange(rowIndex, 1, 1, 3)
    .setValues([[String(name).trim(), gender, amt]]);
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
