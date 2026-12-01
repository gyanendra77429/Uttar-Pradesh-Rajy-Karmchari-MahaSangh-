/* ================================================================
   script.js — index.html aur admin.html dono ke liye
   Purane Firestore collections aur document fields ko hi use karta hai.
   Authentication aur rules add kiye gaye hain; data migration/reset nahi hota.
   ================================================================ */

/* ---------- 1. CONFIG ---------- */
const CONFIG = {
  FIREBASE: {
    projectId: "mahasangh-etawah",
    apiKey: "AIzaSyBJ2hhV7EQBpMRIfxSDtn0060EC1puK2UQ",
    // Firebase Authentication mein banaye gaye admin user ka UID.
    adminUid: "fDpvZUJyAlPN5ZlSpYpBH9nXd7e2"
  },

  adhyaksh: {
    name: "श्री ____________",
    title: "जिला अध्यक्ष",
    photo: "images/adhyaksh.jpg",
    msg: "प्रिय साथियों, महासंघ की इस वेबसाइट पर आपका स्वागत है। आपकी हर समस्या हमारी जिम्मेदारी है — एकजुट होकर हम अपने अधिकारों के लिए आगे बढ़ेंगे।"
  },

  team: [
    { name: "श्री ____________", role: "जिला महामंत्री", photo: "images/team1.jpg" },
    { name: "श्री ____________", role: "जिला कोषाध्यक्ष", photo: "images/team2.jpg" },
    { name: "श्री ____________", role: "जिला उपाध्यक्ष", photo: "images/team3.jpg" },
    { name: "श्री ____________", role: "जिला मंत्री", photo: "images/team4.jpg" },
    { name: "श्री ____________", role: "संगठन मंत्री", photo: "images/team5.jpg" },
    { name: "श्री ____________", role: "प्रचार मंत्री", photo: "images/team6.jpg" }
  ],

  demands: [
    { i: "💰", t: "पुरानी पेंशन बहाली", d: "सभी राज्य कर्मचारियों के लिए पुरानी पेंशन योजना लागू हो।" },
    { i: "📈", t: "महंगाई भत्ता (DA)", d: "DA की किश्तें समय पर और बकाया सहित मिलें।" },
    { i: "🏆", t: "समय पर पदोन्नति", d: "लंबित पदोन्नतियाँ शीघ्र की जाएँ।" },
    { i: "🏥", t: "कैशलेस चिकित्सा", d: "कर्मचारियों व परिवार के लिए कैशलेस इलाज की सुविधा।" },
    { i: "📋", t: "संविदा कर्मियों का नियमितीकरण", d: "संविदा/आउटसोर्स कर्मियों को सम्मानजनक सेवा-शर्तें।" },
    { i: "⚖️", t: "वेतन विसंगति निवारण", d: "वेतनमान की विसंगतियाँ दूर की जाएँ।" }
  ],

  downloads: [
    { t: "शासनादेश (GO) – उदाहरण", url: "downloads/sample-go.pdf" },
    { t: "सदस्यता फॉर्म", url: "downloads/membership-form.pdf" }
  ],

  contact: {
    address: "जिला कार्यालय, उत्तर प्रदेश राज्य कर्मचारी महासंघ, इटावा (उ.प्र.) – 206001",
    phones: ["8273278648"],
    email: "dheeruetw@gmail.com",
    social: { WhatsApp: "https://wa.me/918273278648" }
  },

  defaultNews: [
    { text: "जिला कार्यकारिणी की आगामी बैठक की सूचना यहाँ दिखेगी — एडमिन पैनल से बदलें।" }
  ],

  defaultGallery: [
    { url: "images/g1.jpg", caption: "जिला बैठक" },
    { url: "images/g2.jpg", caption: "सम्मान समारोह" },
    { url: "images/g3.jpg", caption: "ज्ञापन सौंपते हुए" }
  ]
};


/* ---------- 2. COMMON HELPERS ---------- */

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

const esc = value => String(value ?? "").replace(/[&<>"']/g, ch => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
}[ch]));

const PH = "data:image/svg+xml," + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#e2e8f0"/><circle cx="50" cy="38" r="16" fill="#94a3b8"/><path d="M18 90c4-22 20-30 32-30s28 8 32 30z" fill="#94a3b8"/></svg>'
);

function imgTag(src, cls = "", alt = "") {
  return `<img src="${esc(src || PH)}" alt="${esc(alt)}" class="${esc(cls)}" loading="lazy">`;
}

function toast(message) {
  const node = document.createElement("div");
  node.textContent = String(message);
  node.className = "fixed bottom-5 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg z-50 text-sm max-w-[90%]";
  document.body.appendChild(node);
  window.setTimeout(() => node.remove(), String(message).length > 50 ? 9000 : 4000);
}

function fail(error) {
  console.error("Website error:", error);
  const message = error && error.message ? error.message : String(error || "Unknown error");
  toast("❌ " + message.slice(0, 220));
}

function requiredElement(selector) {
  const node = $(selector);
  if (!node) throw new Error("HTML mein zaroori element nahi mila: " + selector);
  return node;
}

function formValue(form, name) {
  const field = form?.elements?.namedItem(name);
  return field && "value" in field ? field.value : "";
}

function setFormValue(form, name, value) {
  const field = form?.elements?.namedItem(name);
  if (field && "value" in field) field.value = value ?? "";
}

function safeNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function formatDate(value) {
  if (!value) return "—";

  let date;

  if (typeof value === "number" || /^\d+$/.test(String(value))) {
    date = new Date(Number(value));
  } else {
    date = new Date(value);
  }

  return Number.isNaN(date.getTime())
    ? esc(value)
    : date.toLocaleString("hi-IN");
}


// Kisi image ka URL kharab ho to sirf us image ko placeholder se badlein.
document.addEventListener("error", event => {
  const target = event.target;

  if (target && target.tagName === "IMG" && !target.dataset.fallbackUsed) {
    target.dataset.fallbackUsed = "1";
    target.src = PH;
  }
}, true);


/* ---------- 3. FIRESTORE REST DATA LAYER ---------- */

const FB = CONFIG.FIREBASE;

const USE_FIREBASE = Boolean(
  FB &&
  FB.projectId &&
  FB.apiKey &&
  FB.apiKey !== "PASTE_YOUR_EXISTING_FIREBASE_API_KEY_HERE"
);

const FIRESTORE_BASE = USE_FIREBASE
  ? `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(FB.projectId)}/databases/(default)/documents`
  : "";

/* ---------- 3A. FIREBASE AUTHENTICATION ---------- */
// ID token Firestore ko bheja jata hai. Refresh token sirf is tab ke
// sessionStorage mein rehta hai; password kabhi store nahi hota.
const AUTH_SESSION_KEY = "mahasangh_admin_auth_v1";
const IDENTITY_TOOLKIT_URL = "https://identitytoolkit.googleapis.com/v1";
const SECURE_TOKEN_URL = "https://securetoken.googleapis.com/v1/token";

function readAdminSession() {
  try {
    const session = JSON.parse(sessionStorage.getItem(AUTH_SESSION_KEY) || "null");
    if (!session || session.uid !== FB.adminUid || !session.refreshToken) return null;
    return session;
  } catch {
    return null;
  }
}

function clearAdminSession() {
  sessionStorage.removeItem(AUTH_SESSION_KEY);
}

async function authRequest(url, options = {}) {
  const response = await fetch(url, options);
  const raw = await response.text();
  let payload = {};
  if (raw) {
    try { payload = JSON.parse(raw); }
    catch { payload = { rawText: raw }; }
  }
  if (!response.ok) {
    const code = payload?.error?.message || payload.rawText || `HTTP ${response.status}`;
    const friendly = {
      INVALID_LOGIN_CREDENTIALS: "ईमेल या पासवर्ड सही नहीं है।",
      EMAIL_NOT_FOUND: "यह ईमेल Firebase Authentication में नहीं मिला।",
      INVALID_PASSWORD: "पासवर्ड सही नहीं है।",
      USER_DISABLED: "यह Firebase user बंद (disabled) है।",
      TOO_MANY_ATTEMPTS_TRY_LATER: "बहुत बार कोशिश हुई है। कुछ समय बाद फिर प्रयास करें।",
      TOKEN_EXPIRED: "लॉगिन समाप्त हो गया है। दोबारा लॉगिन करें।"
    };
    throw new Error(friendly[code] || `Firebase Authentication: ${code}`);
  }
  return payload;
}

async function signInAdmin(email, password) {
  if (!USE_FIREBASE) throw new Error("Firebase configuration उपलब्ध नहीं है।");
  const result = await authRequest(
    `${IDENTITY_TOOLKIT_URL}/accounts:signInWithPassword?key=${encodeURIComponent(FB.apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, returnSecureToken: true })
    }
  );

  // Sirf UID allowlist mein maujood account hi admin ban sakta hai.
  if (result.localId !== FB.adminUid) {
    clearAdminSession();
    throw new Error("इस Firebase account को Admin की अनुमति नहीं है।");
  }
  if (!result.idToken || !result.refreshToken) {
    throw new Error("Firebase ने login token नहीं लौटाया।");
  }

  sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify({
    uid: result.localId,
    idToken: result.idToken,
    refreshToken: result.refreshToken,
    expiresAt: Date.now() + (Number(result.expiresIn) || 3600) * 1000 - 60000
  }));
}

async function getAdminIdToken() {
  if (!USE_FIREBASE) throw new Error("Firebase उपलब्ध नहीं है; Admin actions बंद हैं।");
  const session = readAdminSession();
  if (!session) throw new Error("Admin session नहीं मिला। दोबारा लॉगिन करें।");
  if (session.idToken && Number(session.expiresAt) > Date.now()) {
    return session.idToken;
  }

  try {
    const refreshed = await authRequest(
      `${SECURE_TOKEN_URL}?key=${encodeURIComponent(FB.apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          grant_type: "refresh_token",
          refresh_token: session.refreshToken
        }).toString()
      }
    );

    const uid = refreshed.user_id || session.uid;
    const idToken = refreshed.id_token || refreshed.access_token;
    if (uid !== FB.adminUid || !idToken) {
      clearAdminSession();
      throw new Error("Admin session verify नहीं हो सका। दोबारा लॉगिन करें।");
    }

    sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify({
      uid,
      idToken,
      refreshToken: refreshed.refresh_token || session.refreshToken,
      expiresAt: Date.now() + (Number(refreshed.expires_in) || 3600) * 1000 - 60000
    }));
    return idToken;
  } catch (error) {
    clearAdminSession();
    throw error;
  }
}

async function adminAuthHeaders() {
  const idToken = await getAdminIdToken();
  return { Authorization: `Bearer ${idToken}` };
}

const ALLOWED_COLLECTIONS = new Set([
  "news",
  "gallery",
  "grievances",
  "team",
  "settings"
]);

function collectionPath(collection) {
  if (!ALLOWED_COLLECTIONS.has(collection)) {
    throw new Error("Unknown Firestore collection: " + collection);
  }

  return `${FIRESTORE_BASE}/${encodeURIComponent(collection)}`;
}


function firestoreEncode(value) {
  if (value === null || value === undefined) {
    return { nullValue: null };
  }

  if (typeof value === "boolean") {
    return { booleanValue: value };
  }

  if (typeof value === "number") {
    return Number.isInteger(value)
      ? { integerValue: String(value) }
      : { doubleValue: value };
  }

  if (Array.isArray(value)) {
    return {
      arrayValue: {
        values: value.map(firestoreEncode)
      }
    };
  }

  if (typeof value === "object") {
    if (typeof File !== "undefined" && value instanceof File) {
      return { stringValue: value.name || "" };
    }

    const fields = {};

    for (const [key, child] of Object.entries(value)) {
      fields[key] = firestoreEncode(child);
    }

    return { mapValue: { fields } };
  }

  return { stringValue: String(value) };
}


function firestoreDecode(value) {
  if (!value || typeof value !== "object") return null;

  if (Object.prototype.hasOwnProperty.call(value, "stringValue")) {
    return value.stringValue;
  }

  if (Object.prototype.hasOwnProperty.call(value, "integerValue")) {
    return Number(value.integerValue);
  }

  if (Object.prototype.hasOwnProperty.call(value, "doubleValue")) {
    return Number(value.doubleValue);
  }

  if (Object.prototype.hasOwnProperty.call(value, "booleanValue")) {
    return value.booleanValue;
  }

  if (Object.prototype.hasOwnProperty.call(value, "nullValue")) {
    return null;
  }

  if (value.timestampValue) return value.timestampValue;
  if (value.bytesValue) return value.bytesValue;
  if (value.referenceValue) return value.referenceValue;

  if (value.arrayValue) {
    return (value.arrayValue.values || []).map(firestoreDecode);
  }

  if (value.mapValue) {
    const result = {};

    for (const [key, child] of Object.entries(value.mapValue.fields || {})) {
      result[key] = firestoreDecode(child);
    }

    return result;
  }

  return null;
}


function firestoreDocument(document) {
  const result = {};

  for (const [key, value] of Object.entries(document.fields || {})) {
    result[key] = firestoreDecode(value);
  }

  result.id = document.name
    ? document.name.split("/").pop()
    : (result.id || "");

  return result;
}


function toFirestoreDocument(data) {
  const fields = {};

  for (const [key, value] of Object.entries(data || {})) {
    if (key === "id" || value === undefined) continue;
    fields[key] = firestoreEncode(value);
  }

  return { fields };
}


async function firestoreRequest(url, options = {}) {
  const response = await fetch(url, options);

  let payload = {};
  const raw = await response.text();

  if (raw) {
    try {
      payload = JSON.parse(raw);
    } catch {
      payload = { rawText: raw };
    }
  }

  if (!response.ok) {
    const apiMessage =
      payload?.error?.message ||
      payload?.error?.status ||
      payload.rawText;

    const error = new Error(
      apiMessage || `Firebase HTTP ${response.status}`
    );

    error.status = response.status;
    throw error;
  }

  return payload;
}


function firestoreUrl(path, params = {}) {
  const query = new URLSearchParams({
    key: FB.apiKey,
    ...params
  });

  return `${path}?${query.toString()}`;
}


function localRead(collection) {
  try {
    const value = JSON.parse(localStorage.getItem(collection) || "[]");
    return Array.isArray(value) ? value : [];
  } catch (error) {
    console.error("LocalStorage read error:", error);
    return [];
  }
}


const DB = {

  async list(collection) {
    if (collection === "grievances") await getAdminIdToken();
    if (!USE_FIREBASE) return localRead(collection);

    const path = collectionPath(collection);
    const headers = collection === "grievances" ? await adminAuthHeaders() : {};
    let nextPageToken = "";
    const records = [];

    do {
      const params = { pageSize: "300" };
      if (nextPageToken) params.pageToken = nextPageToken;
      const data = await firestoreRequest(firestoreUrl(path, params), { headers });
      for (const doc of data.documents || []) records.push(firestoreDocument(doc));
      nextPageToken = data.nextPageToken || "";
    } while (nextPageToken);

    records.sort((a, b) => {
      if (collection === "team") return safeNumber(a.ord) - safeNumber(b.ord);
      return safeNumber(b.ts) - safeNumber(a.ts);
    });
    return records;
  },

  async add(collection, object) {
    // Public users ko sirf grievance create karne diya gaya hai.
    if (collection !== "grievances") await getAdminIdToken();
    const data = { ...(object || {}) };
    if (data.ts === undefined || data.ts === null || data.ts === "") data.ts = Date.now();

    if (USE_FIREBASE) {
      const headers = { "Content-Type": "application/json" };
      if (collection !== "grievances") Object.assign(headers, await adminAuthHeaders());
      await firestoreRequest(firestoreUrl(collectionPath(collection)), {
        method: "POST",
        headers,
        body: JSON.stringify(toFirestoreDocument(data))
      });
      return;
    }

    if (collection !== "grievances") throw new Error("Firebase connected nahi hai; admin write roka gaya.");
    const records = localRead(collection);
    records.push({ id: "i" + Date.now() + Math.random().toString(36).slice(2, 7), ...data });
    localStorage.setItem(collection, JSON.stringify(records));
  },

  async get(collection, id) {
    if (!(collection === "settings" && id === "site")) await getAdminIdToken();
    if (USE_FIREBASE) {
      const path = `${collectionPath(collection)}/${encodeURIComponent(id)}`;
      try {
        const data = await firestoreRequest(firestoreUrl(path));
        return data.fields ? firestoreDocument(data) : {};
      } catch (error) {
        if (error.status === 404 || /NOT_FOUND|404|not found/i.test(error.message || "")) return {};
        throw error;
      }
    }
    return localRead(collection).find(item => item.id === id) || {};
  },

  async set(collection, id, object) {
    await getAdminIdToken();
    const data = { ...(object || {}) };
    if (USE_FIREBASE) {
      const path = `${collectionPath(collection)}/${encodeURIComponent(id)}`;
      const params = new URLSearchParams({ key: FB.apiKey });
      for (const key of Object.keys(data)) {
        if (key !== "id" && data[key] !== undefined) params.append("updateMask.fieldPaths", key);
      }
      await firestoreRequest(`${path}?${params.toString()}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", ...(await adminAuthHeaders()) },
        body: JSON.stringify(toFirestoreDocument(data))
      });
      return;
    }
    throw new Error("Firebase connected nahi hai; admin write roka gaya.");
  },

  async del(collection, id) {
    await getAdminIdToken();
    if (USE_FIREBASE) {
      const path = `${collectionPath(collection)}/${encodeURIComponent(id)}`;
      await firestoreRequest(firestoreUrl(path), {
        method: "DELETE",
        headers: await adminAuthHeaders()
      });
      return;
    }
    throw new Error("Firebase connected nahi hai; admin delete roka gaya.");
  }
};

/* ---------- 4. PHOTO HELPERS ---------- */

function readImage(
  file,
  maxDimension,
  outputType = "image/jpeg",
  quality = 0.78
) {
  return new Promise((resolve, reject) => {
    if (!file) {
      return reject(new Error("फोटो फाइल नहीं मिली।"));
    }

    if (!file.type || !file.type.startsWith("image/")) {
      return reject(
        new Error("कृपया JPG, PNG या WEBP फोटो चुनें।")
      );
    }

    const reader = new FileReader();

    reader.onerror = () => {
      reject(new Error("फोटो पढ़ी नहीं जा सकी।"));
    };

    reader.onload = () => {
      const image = new Image();

      image.onerror = () => {
        reject(new Error("फोटो खुल नहीं सकी।"));
      };

      image.onload = () => {
        const scale = Math.min(
          1,
          maxDimension / Math.max(image.width, image.height)
        );

        const canvas = document.createElement("canvas");

        canvas.width = Math.max(
          1,
          Math.round(image.width * scale)
        );

        canvas.height = Math.max(
          1,
          Math.round(image.height * scale)
        );

        const context = canvas.getContext("2d");

        if (!context) {
          return reject(
            new Error("फोटो प्रोसेस नहीं हो सकी।")
          );
        }

        if (outputType === "image/jpeg") {
          context.fillStyle = "#ffffff";
          context.fillRect(0, 0, canvas.width, canvas.height);
        }

        context.drawImage(
          image,
          0,
          0,
          canvas.width,
          canvas.height
        );

        try {
          const dataUrl = canvas.toDataURL(
            outputType,
            quality
          );

          if (dataUrl.length > 700000) {
            return reject(
              new Error("फोटो बहुत बड़ी है। छोटी/कम रिज़ॉल्यूशन वाली फोटो चुनें।")
            );
          }

          resolve(dataUrl);

        } catch (error) {
          reject(error);
        }
      };

      image.src = String(reader.result || "");
    };

    reader.readAsDataURL(file);
  });
}


// Logo + Adhyaksh ki jaankari
async function getSite() {
  const site = { ...CONFIG.adhyaksh };

  const saved = await DB.get("settings", "site");

  for (const [key, value] of Object.entries(saved || {})) {
    if (
      key !== "id" &&
      value !== undefined &&
      value !== null &&
      value !== ""
    ) {
      site[key] = value;
    }
  }

  return site;
}


const ADMIN_STATE = {
  team: [],
  pending: {},
  editId: null
};


/* ---------- 5. PUBLIC HOME PAGE (index.html) ---------- */

async function loadSite() {
  try {
    const site = await getSite();

    const photo = $("#hPhoto");
    const name = $("#hName");
    const title = $("#hTitle");
    const message = $("#hMsg");
    const logo = $("#logo");

    if (photo) photo.src = site.photo || PH;

    if (name) {
      name.textContent = site.name || CONFIG.adhyaksh.name;
    }

    if (title) {
      title.textContent =
        `${site.title || CONFIG.adhyaksh.title} – उ.प्र. राज्य कर्मचारी महासंघ, इटावा`;
    }

    if (message) {
      message.textContent = site.msg || CONFIG.adhyaksh.msg;
    }

    if (logo && site.logo) {
      logo.src = site.logo;
    }

  } catch (error) {
    fail(error);
  }
}


async function loadTeam() {
  const container = $("#teamGrid");

  if (!container) return;

  try {
    const records = await DB.list("team");
    const members = records.length ? records : CONFIG.team;

    container.innerHTML = members.map(member => `
      <div class="card p-3 text-center">
        ${imgTag(
          member.photo,
          "w-24 h-24 sm:w-28 sm:h-28 mx-auto rounded-full object-cover",
          member.name
        )}

        <h3 class="mt-2 font-bold text-sm sm:text-base">
          ${esc(member.name)}
        </h3>

        <p class="text-xs sm:text-sm text-orange-600 font-semibold">
          ${esc(member.role)}
        </p>
      </div>
    `).join("");

  } catch (error) {
    container.innerHTML = CONFIG.team.map(member => `
      <div class="card p-3 text-center">
        ${imgTag(
          member.photo,
          "w-24 h-24 mx-auto rounded-full object-cover",
          member.name
        )}

        <h3 class="mt-2 font-bold">
          ${esc(member.name)}
        </h3>

        <p>${esc(member.role)}</p>
      </div>
    `).join("");

    fail(error);
  }
}


async function loadNews() {
  const ticker = $("#ticker");

  if (!ticker) return;

  try {
    const records = await DB.list("news");
    const news = records.length ? records : CONFIG.defaultNews;

    ticker.innerHTML = news.map(item => `
      <span class="mx-8">
        📢 ${esc(item.text || item.title || "")}
      </span>
    `).join("");

  } catch (error) {
    ticker.innerHTML = CONFIG.defaultNews.map(item => `
      <span class="mx-8">📢 ${esc(item.text)}</span>
    `).join("");

    fail(error);
  }
}


async function loadGallery() {
  const gallery = $("#galleryGrid");

  if (!gallery) return;

  try {
    const records = await DB.list("gallery");

    const photos = (
      records.length
        ? records
        : CONFIG.defaultGallery
    ).slice(0, 24);

    gallery.innerHTML = photos.map(item => `
      <figure class="relative overflow-hidden rounded-xl cursor-zoom-in">

        ${imgTag(
          item.url || item.photo,
          "w-full h-36 sm:h-52 object-cover",
          item.caption || "गैलरी फोटो"
        )}

        <figcaption class="absolute bottom-0 inset-x-0 bg-black/55 text-white text-xs p-1.5">
          ${esc(item.caption || "")}
        </figcaption>

      </figure>
    `).join("");

  } catch (error) {
    gallery.innerHTML = CONFIG.defaultGallery.map(item => `
      <figure class="relative overflow-hidden rounded-xl">

        ${imgTag(
          item.url,
          "w-full h-36 sm:h-52 object-cover",
          item.caption
        )}

        <figcaption class="absolute bottom-0 inset-x-0 bg-black/55 text-white text-xs p-1.5">
          ${esc(item.caption)}
        </figcaption>

      </figure>
    `).join("");

    fail(error);
  }
}


function initHome() {
  const contact = CONFIG.contact;

  const demandGrid = $("#demandGrid");

  if (demandGrid) {
    demandGrid.innerHTML = CONFIG.demands.map(item => `
      <div class="card p-4 border-l-4 border-orange-500">

        <div class="text-2xl">
          ${esc(item.i)}
        </div>

        <h3 class="font-bold text-blue-900 mt-1">
          ${esc(item.t)}
        </h3>

        <p class="text-sm text-slate-600 mt-1">
          ${esc(item.d)}
        </p>

      </div>
    `).join("");
  }


  const downloadList = $("#dlList");

  if (downloadList) {
    downloadList.innerHTML = CONFIG.downloads.map(item => `
      <a
        href="${esc(item.url)}"
        target="_blank"
        rel="noopener"
        class="card flex items-center gap-3 p-4"
      >
        <span class="text-2xl">📄</span>

        <span class="flex-1 font-semibold">
          ${esc(item.t)}
        </span>

        <span class="text-blue-700 text-sm font-bold">
          ⬇ डाउनलोड
        </span>
      </a>
    `).join("");
  }


  const contactBox = $("#contactBox");

  if (contactBox) {
    contactBox.innerHTML =
      `<p>📍 ${esc(contact.address)}</p>` +

      contact.phones.map(phone => `
        <p>
          📞
          <a
            class="text-blue-700 font-semibold"
            href="tel:${esc(phone)}"
          >
            ${esc(phone)}
          </a>
        </p>
      `).join("") +

      `
        <p>
          ✉️
          <a
            class="text-blue-700 font-semibold"
            href="mailto:${esc(contact.email)}"
          >
            ${esc(contact.email)}
          </a>
        </p>
      `;
  }


  const social = $("#social");

  if (social) {
    social.innerHTML = Object.entries(contact.social).map(([name, url]) => `
      <a
        class="btn-ghost text-sm"
        href="${esc(url)}"
        target="_blank"
        rel="noopener"
      >
        ${esc(name)}
      </a>
    `).join("");
  }


  const year = $("#yr");

  if (year) {
    year.textContent = String(new Date().getFullYear());
  }


  // Har section ka data alag load hoga.
  // Ek section fail hone par baaki sections nahi rukenge.

  void loadSite();
  void loadTeam();
  void loadNews();
  void loadGallery();


  // Mobile menu

  const menuButton = $("#menuBtn");
  const nav = $("#nav");

  if (menuButton && nav) {
    menuButton.addEventListener("click", () => {
      nav.classList.toggle("hidden");
    });
  }

  if (nav) {
    nav.addEventListener("click", event => {
      if (event.target.closest("a")) {
        nav.classList.add("hidden");
      }
    });
  }


  // Gallery lightbox

  const gallery = $("#galleryGrid");
  const lightbox = $("#lb");
  const lightboxImage = $("#lbImg");

  if (gallery && lightbox && lightboxImage) {
    gallery.addEventListener("click", event => {
      const image = event.target.closest("img");

      if (!image) return;

      lightboxImage.src = image.src;
      lightbox.classList.remove("hidden");
      lightbox.classList.add("flex");
    });

    lightbox.addEventListener("click", () => {
      lightbox.classList.add("hidden");
      lightbox.classList.remove("flex");
    });
  }


  // Grievance form

  const grievanceForm = $("#gform");

  if (grievanceForm) {
    grievanceForm.addEventListener("submit", async event => {
      event.preventDefault();

      const button = $("#gBtn");
      const data = {};

      for (const [key, value] of new FormData(grievanceForm).entries()) {
        // File object ki jagah sirf uska naam save hota hai.
        data[key] =
          (typeof File !== "undefined" && value instanceof File)
            ? (value.name || "")
            : value;
      }

      const mobile = data.mobile || "";

      if (!/^[6-9]\d{9}$/.test(String(mobile))) {
        toast("❌ सही 10 अंकों का मोबाइल नंबर डालें");
        return;
      }

      if (button) button.disabled = true;

      try {
        await DB.add("grievances", data);

        grievanceForm.reset();

        toast("✅ आपकी समस्या दर्ज हो गई");

      } catch (error) {
        fail(error);

      } finally {
        if (button) button.disabled = false;
      }
    });
  }
                              }

/* ---------- 6. ADMIN PANEL (admin.html) ---------- */

async function loadAdmin() {
  const collections = [
    "news",
    "gallery",
    "grievances",
    "team"
  ];

  const results = await Promise.all(
    collections.map(async collection => {
      try {
        return [
          collection,
          await DB.list(collection),
          null
        ];
      } catch (error) {
        return [collection, [], error];
      }
    })
  );

  const data = {};

  for (const [collection, records, error] of results) {
    data[collection] = records;

    if (error) {
      fail(new Error(`${collection}: ${error.message}`));
    }
  }

  const news = data.news;
  const gallery = data.gallery;
  const grievances = data.grievances;
  const team = data.team;

  ADMIN_STATE.team = team;


  const empty = `
    <p class="text-sm text-slate-500">
      अभी कोई रिकॉर्ड उपलब्ध नहीं है।
    </p>
  `;


  const deleteButton = (collection, item) => `
    <button
      type="button"
      data-del="${esc(collection)}|${esc(item.id)}"
      class="text-red-600 px-2"
      aria-label="हटाएँ"
    >
      🗑
    </button>
  `;


  const row = (collection, item, content) => `
    <div class="flex gap-2 items-start border-b py-2">
      ${content}
      ${deleteButton(collection, item)}
    </div>
  `;


  // News list

  const newsList = $("#newsList");

  if (newsList) {
    newsList.innerHTML = news.map(item =>
      row(
        "news",
        item,
        `
          <p class="flex-1 text-sm">
            ${esc(item.text || item.title || "")}
          </p>
        `
      )
    ).join("") || empty;
  }


  // Gallery list

  const galleryList = $("#galList");

  if (galleryList) {
    galleryList.innerHTML = gallery.map(item =>
      row(
        "gallery",
        item,
        `
          ${imgTag(
            item.url || item.photo,
            "w-14 h-14 rounded object-cover",
            item.caption || "गैलरी फोटो"
          )}

          <p class="flex-1 text-sm">
            ${esc(item.caption || "")}
          </p>
        `
      )
    ).join("") || empty;
  }


  // Grievances list

  const grievanceList = $("#gList");

  if (grievanceList) {
    grievanceList.innerHTML = grievances.map(item => {

      // Purane aur naye form dono ke field names support hote hain.

      const name =
        item.employeeName ||
        item.name ||
        item.fullName ||
        "—";

      const father =
        item.fatherName ||
        item.father ||
        "";

      const department =
        item.department ||
        item.dept ||
        "";

      const tehsil = item.tehsil || "";
      const block = item.block || "";

      const designation =
        item.designation ||
        "";

      const issue =
        item.issue ||
        item.issueType ||
        item.problem ||
        "";

      const mobile =
        item.mobile ||
        item.phone ||
        "";

      const application =
        item.application ||
        item.applicationName ||
        "";

      const location = [
        department,
        tehsil,
        block
      ].filter(Boolean).join(" • ");

      const details = [
        father && `पिता: ${father}`,
        designation && `पद: ${designation}`,
        location
      ].filter(Boolean).join(" • ");


      return row(
        "grievances",
        item,
        `
          <div class="flex-1 text-sm min-w-0">

            <b>${esc(name)}</b>

            ${
              details
                ? `<p class="text-slate-600">${esc(details)}</p>`
                : ""
            }

            ${
              mobile
                ? `
                  <p>
                    📞
                    <a
                      class="text-blue-700"
                      href="tel:${esc(mobile)}"
                    >
                      ${esc(mobile)}
                    </a>
                  </p>
                `
                : ""
            }

            <p class="mt-1 bg-slate-50 p-2 rounded">
              ${esc(issue)}
            </p>

            ${
              application
                ? `
                  <p class="mt-1 text-xs text-slate-600">
                    संलग्नक का नाम: ${esc(application)}
                  </p>
                `
                : ""
            }

            <p class="text-xs text-slate-500 mt-1">
              ${formatDate(item.ts || item.createdAt)}
            </p>

          </div>
        `
      );

    }).join("") || empty;
  }


  // Team list

  const teamList = $("#teamList");

  if (teamList) {
    teamList.innerHTML = team.map(item =>
      row(
        "team",
        item,
        `
          ${imgTag(
            item.photo,
            "w-14 h-14 rounded-full object-cover",
            item.name
          )}

          <div class="flex-1 text-sm">

            <b>${esc(item.name)}</b>

            <br>

            <span class="text-orange-600">
              ${esc(item.role)}
            </span>

          </div>

          <button
            type="button"
            data-edit="${esc(item.id)}"
            class="px-2"
            aria-label="बदलें"
          >
            ✏️
          </button>
        `
      )
    ).join("") ||

    `
      <button
        id="seed"
        type="button"
        class="btn-ghost text-sm text-blue-800"
      >
        ⬇ डिफ़ॉल्ट पदाधिकारी लोड करें
      </button>
    `;
  }


  // Grievances count

  const grievanceCount = $("#gCount");

  if (grievanceCount) {
    grievanceCount.textContent = String(grievances.length);
  }
}



/* ---------- 7. SITE SETTINGS ---------- */

async function fillSite() {
  const form = $("#siteForm");

  if (!form) return;

  try {
    const site = await getSite();

    setFormValue(form, "name", site.name || "");
    setFormValue(form, "title", site.title || "");
    setFormValue(form, "msg", site.msg || "");

    const photoPreview = $("#photoPrev");
    const logoPreview = $("#logoPrev");
    const teamPreview = $("#tPrev");

    if (photoPreview) {
      photoPreview.src = site.photo || PH;
    }

    if (logoPreview) {
      logoPreview.src = site.logo || "images/logo.png";
    }

    if (teamPreview) {
      teamPreview.src = PH;
    }

  } catch (error) {
    fail(error);
  }
}



/* ---------- 8. ADMIN LOGIN ---------- */

function initAdmin() {

  const login = $("#login");
  const loginForm = $("#loginForm");
  const emailInput = $("#email");
  const passwordInput = $("#pw");
  const panel = $("#panel");
  const logoutButton = $("#logout");
  const warning = $("#warn");

  if (!login || !loginForm || !emailInput || !passwordInput || !panel) {
    fail(new Error("Admin login form ke zaroori IDs nahi mile."));
    return;
  }

  const isLoggedIn = () => Boolean(readAdminSession());

  const showPanel = async () => {
    let loggedIn = isLoggedIn();
    if (loggedIn) {
      try {
        await getAdminIdToken();
      } catch (error) {
        clearAdminSession();
        loggedIn = false;
      }
    }

    login.classList.toggle("hidden", loggedIn);
    panel.classList.toggle("hidden", !loggedIn);

    if (loggedIn) {
      await Promise.allSettled([loadAdmin(), fillSite()]);
    }
  };

  // Firebase Authentication se login; sirf configured UID admin hai.
  loginForm.addEventListener("submit", async event => {
    event.preventDefault();
    const email = String(emailInput.value || "").trim();
    const password = String(passwordInput.value || "");
    const submitButton = loginForm.querySelector('button[type="submit"], button');
    if (!email || !password) return toast("ईमेल और पासवर्ड दोनों भरें।");
    if (submitButton) submitButton.disabled = true;

    try {
      await signInAdmin(email, password);
      passwordInput.value = "";
      await showPanel();
      toast("✅ Firebase Admin login सफल");
    } catch (error) {
      clearAdminSession();
      fail(error);
      passwordInput.focus();
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });

  if (logoutButton) {
    logoutButton.addEventListener("click", async () => {
      clearAdminSession();
      await showPanel();
      toast("आप लॉगआउट हो गए हैं।");
    });
  }


  if (warning) {
    warning.classList.toggle("hidden", USE_FIREBASE);
  }



  /* ---------- NEWS FORM ---------- */

  const newsForm = $("#newsForm");

  if (newsForm) {

    newsForm.addEventListener("submit", async event => {

      event.preventDefault();

      const button = newsForm.querySelector(
        'button[type="submit"], button'
      );

      if (button) {
        button.disabled = true;
      }

      try {

        const text = formValue(newsForm, "text").trim();

        if (!text) {
          throw new Error("समाचार लिखें।");
        }

        await DB.add("news", { text });

        newsForm.reset();

        toast("✅ समाचार जुड़ गया");

        await loadAdmin();

      } catch (error) {

        fail(error);

      } finally {

        if (button) button.disabled = false;

      }
    });
  }



  /* ---------- GALLERY UPLOAD ---------- */

  const galleryForm = $("#galForm");

  if (galleryForm) {

    galleryForm.addEventListener("submit", async event => {

      event.preventDefault();

      const fileInput = $("#gFile");

      const files = fileInput
        ? Array.from(fileInput.files || [])
        : [];

      const caption = formValue(
        galleryForm,
        "caption"
      ).trim();

      const button = galleryForm.querySelector(
        'button[type="submit"], button'
      );


      if (!files.length) {
        toast("पहले गैलरी की फोटो चुनें।");
        return;
      }

      if (button) button.disabled = true;


      try {

        for (let index = 0; index < files.length; index++) {

          if (button) {
            button.textContent =
              `अपलोड हो रही है ${index + 1}/${files.length}…`;
          }

          const url = await readImage(
            files[index],
            800,
            "image/jpeg",
            0.72
          );

          await DB.add("gallery", {
            url,
            caption
          });
        }


        galleryForm.reset();

        toast(`✅ ${files.length} फोटो जुड़ गईं`);

        await loadAdmin();

      } catch (error) {

        fail(error);

      } finally {

        if (button) {
          button.disabled = false;
          button.textContent = "फोटो जोड़ें";
        }

      }
    });
  }



  /* ---------- DELETE RECORD ---------- */

  document.addEventListener("click", async event => {

    const button = event.target.closest("[data-del]");

    if (!button || !isLoggedIn()) return;

    if (
      !window.confirm(
        "क्या आप इस रिकॉर्ड को हटाना चाहते हैं?"
      )
    ) {
      return;
    }


    const [collection, ...idParts] =
      button.dataset.del.split("|");

    const id = idParts.join("|");

    if (!id) {
      return toast("रिकॉर्ड ID नहीं मिली।");
    }

    button.disabled = true;


    try {

      await DB.del(collection, id);

      toast("✅ रिकॉर्ड हट गया");

      await loadAdmin();

    } catch (error) {

      button.disabled = false;

      fail(error);

    }

  });



  /* ---------- GRIEVANCES CSV EXPORT ---------- */

  const csvButton = $("#csv");

  if (csvButton) {

    csvButton.addEventListener("click", async () => {

      try {

        const records = await DB.list("grievances");

        const headers = [
          "employeeName",
          "name",
          "fatherName",
          "department",
          "dept",
          "tehsil",
          "block",
          "designation",
          "issueType",
          "issue",
          "mobile",
          "application",
          "ts"
        ];


        const quote = value =>
          `"${String(value ?? "").replace(/"/g, '""')}"`;


        const rows = [
          headers,

          ...records.map(item =>
            headers.map(key => {

              if (key === "ts") {
                return formatDate(item.ts || item.createdAt);
              }

              return item[key] ?? "";

            })
          )
        ];


        const csv =
          "\ufeff" +
          rows.map(row =>
            row.map(quote).join(",")
          ).join("\r\n");


        const blobUrl = URL.createObjectURL(
          new Blob(
            [csv],
            { type: "text/csv;charset=utf-8" }
          )
        );


        const link = document.createElement("a");

        link.href = blobUrl;
        link.download = "grievances.csv";

        document.body.appendChild(link);

        link.click();

        link.remove();

        URL.revokeObjectURL(blobUrl);

      } catch (error) {

        fail(error);

      }

    });
  }



  /* ---------- LOGO / PHOTO PICKERS ---------- */

  const bindPhotoPicker = (
    fileSelector,
    previewSelector,
    stateKey,
    max,
    type
  ) => {

    const input = $(fileSelector);

    if (!input) return;

    input.addEventListener("change", async event => {

      const file =
        event.target.files &&
        event.target.files[0];

      if (!file) return;


      try {

        ADMIN_STATE.pending[stateKey] = await readImage(
          file,
          max,
          type,
          0.78
        );

        const preview = $(previewSelector);

        if (preview) {
          preview.src = ADMIN_STATE.pending[stateKey];
        }

      } catch (error) {

        fail(error);

      }

    });
  };


  bindPhotoPicker(
    "#logoFile",
    "#logoPrev",
    "logo",
    300,
    "image/png"
  );

  bindPhotoPicker(
    "#photoFile",
    "#photoPrev",
    "photo",
    500,
    "image/jpeg"
  );

  bindPhotoPicker(
    "#tFile",
    "#tPrev",
    "tphoto",
    400,
    "image/jpeg"
  );



  /* ---------- SAVE SITE SETTINGS ---------- */

  const siteForm = $("#siteForm");

  if (siteForm) {

    siteForm.addEventListener("submit", async event => {

      event.preventDefault();

      const data = {
        name: formValue(siteForm, "name").trim(),
        title: formValue(siteForm, "title").trim(),
        msg: formValue(siteForm, "msg").trim()
      };

      if (ADMIN_STATE.pending.logo) {
        data.logo = ADMIN_STATE.pending.logo;
      }

      if (ADMIN_STATE.pending.photo) {
        data.photo = ADMIN_STATE.pending.photo;
      }


      const button = siteForm.querySelector(
        'button[type="submit"], button'
      );

      if (button) button.disabled = true;


      try {

        await DB.set(
          "settings",
          "site",
          data
        );

        ADMIN_STATE.pending.logo = null;
        ADMIN_STATE.pending.photo = null;

        toast("✅ वेबसाइट की जानकारी सेव हो गई");

        await loadSite();

      } catch (error) {

        fail(error);

      } finally {

        if (button) button.disabled = false;

      }
    });
  }



  /* ---------- TEAM ADD / EDIT ---------- */

  const teamForm = $("#teamForm");
  const teamButton = $("#tBtn");
  const cancelButton = $("#tCancel");


  const resetTeamForm = () => {

    ADMIN_STATE.editId = null;
    ADMIN_STATE.pending.tphoto = null;

    if (teamForm) {
      teamForm.reset();
    }

    const preview = $("#tPrev");

    if (preview) {
      preview.src = PH;
    }

    if (teamButton) {
      teamButton.textContent = "पदाधिकारी जोड़ें";
    }

    if (cancelButton) {
      cancelButton.classList.add("hidden");
    }
  };


  if (teamForm) {

    teamForm.addEventListener("submit", async event => {

      event.preventDefault();

      const data = {
        name: formValue(teamForm, "name").trim(),
        role: formValue(teamForm, "role").trim()
      };


      if (!data.name || !data.role) {
        toast("पदाधिकारी का नाम और पद दोनों भरें।");
        return;
      }


      if (ADMIN_STATE.pending.tphoto) {
        data.photo = ADMIN_STATE.pending.tphoto;
      }

      if (teamButton) teamButton.disabled = true;


      try {

        if (ADMIN_STATE.editId) {

          await DB.set(
            "team",
            ADMIN_STATE.editId,
            data
          );

          toast("✅ पदाधिकारी की जानकारी अपडेट हो गई");

        } else {

          data.photo = data.photo || "";
          data.ord = Date.now();

          await DB.add("team", data);

          toast("✅ पदाधिकारी जुड़ गया");

        }


        resetTeamForm();

        await loadAdmin();
        await loadTeam();

      } catch (error) {

        fail(error);

      } finally {

        if (teamButton) {
          teamButton.disabled = false;
        }

      }
    });
  }


  if (cancelButton) {
    cancelButton.addEventListener(
      "click",
      resetTeamForm
    );
  }



  /* ---------- TEAM EDIT BUTTON / DEFAULT TEAM ---------- */

  document.addEventListener("click", async event => {

    if (!isLoggedIn()) return;

    const editButton = event.target.closest("[data-edit]");


    if (editButton) {

      const member = ADMIN_STATE.team.find(
        item => item.id === editButton.dataset.edit
      );

      if (!member || !teamForm) return;


      ADMIN_STATE.editId = member.id;
      ADMIN_STATE.pending.tphoto = null;

      const teamFile = $("#tFile");

      if (teamFile) {
        teamFile.value = "";
      }


      setFormValue(
        teamForm,
        "name",
        member.name || ""
      );

      setFormValue(
        teamForm,
        "role",
        member.role || ""
      );


      const preview = $("#tPrev");

      if (preview) {
        preview.src = member.photo || PH;
      }

      if (teamButton) {
        teamButton.textContent = "अपडेट करें";
      }

      if (cancelButton) {
        cancelButton.classList.remove("hidden");
      }

      teamForm.scrollIntoView({
        behavior: "smooth",
        block: "center"
      });

      return;
    }



    // Default team sirf tab add hogi jab database mein team khaali ho.

    if (event.target.closest("#seed")) {

      const seedButton = event.target.closest("#seed");

      if (!seedButton) return;

      seedButton.disabled = true;


      try {

        const existing = await DB.list("team");

        if (existing.length) {

          toast(
            "पहले से पदाधिकारी रिकॉर्ड मौजूद हैं; डिफ़ॉल्ट रिकॉर्ड नहीं जोड़े गए।"
          );

        } else {

          for (const [index, member] of CONFIG.team.entries()) {

            await DB.add("team", {
              ...member,
              ord: index + 1
            });

          }

          toast("✅ डिफ़ॉल्ट पदाधिकारी जुड़ गए");

          await loadAdmin();
          await loadTeam();

        }

      } catch (error) {

        seedButton.disabled = false;

        fail(error);

      }
    }

  });



  // Firebase status

  if (!USE_FIREBASE) {
    toast(
      "Firebase configuration नहीं मिली है; Admin login और database changes बंद हैं।"
    );
  }


  void showPanel();
}



/* ---------- 9. START WEBSITE ---------- */

function startWebsite() {

  const page = document.body?.dataset?.page;

  if (page === "admin") {
    initAdmin();
  } else {
    initHome();
  }

}


if (document.readyState === "loading") {

  document.addEventListener(
    "DOMContentLoaded",
    startWebsite,
    { once: true }
  );

} else {

  startWebsite();

}
