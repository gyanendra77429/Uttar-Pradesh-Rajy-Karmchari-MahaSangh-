/* ================================================================
   script.js — index.html aur admin.html dono ke liye
   Purane Firestore collections aur document fields ko hi use karta hai.
   Koi collection reset/clear ya purana record delete nahi karta.
   ================================================================ */

/* ---------- 1. CONFIG ---------- */
const CONFIG = {
  ADMIN_PASSWORD: "CHANGE_THIS_ADMIN_PASSWORD",

  FIREBASE: {
    projectId: "mahasangh-etawah",
    apiKey: "PASTE_YOUR_EXISTING_FIREBASE_API_KEY_HERE"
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
    if (!USE_FIREBASE) {
      return localRead(collection);
    }

    const path = collectionPath(collection);
    let nextPageToken = "";
    const records = [];

    do {
      const params = { pageSize: "300" };

      if (nextPageToken) {
        params.pageToken = nextPageToken;
      }

      const data = await firestoreRequest(
        firestoreUrl(path, params)
      );

      for (const doc of data.documents || []) {
        records.push(firestoreDocument(doc));
      }

      nextPageToken = data.nextPageToken || "";

    } while (nextPageToken);

    records.sort((a, b) => {
      if (collection === "team") {
        return safeNumber(a.ord) - safeNumber(b.ord);
      }

      return safeNumber(b.ts) - safeNumber(a.ts);
    });

    return records;
  },


  async add(collection, object) {
    const data = { ...(object || {}) };

    if (data.ts === undefined || data.ts === null || data.ts === "") {
      data.ts = Date.now();
    }

    if (USE_FIREBASE) {
      const path = collectionPath(collection);
      const url = firestoreUrl(path);

      await firestoreRequest(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(toFirestoreDocument(data))
      });

      return;
    }

    const records = localRead(collection);

    records.push({
      id: "i" + Date.now() + Math.random().toString(36).slice(2, 7),
      ...data
    });

    localStorage.setItem(collection, JSON.stringify(records));
  },


  async get(collection, id) {
    if (USE_FIREBASE) {
      const path =
        `${collectionPath(collection)}/${encodeURIComponent(id)}`;

      try {
        const data = await firestoreRequest(firestoreUrl(path));

        return data.fields
          ? firestoreDocument(data)
          : {};

      } catch (error) {
        if (
          error.status === 404 ||
          /NOT_FOUND|404|not found/i.test(error.message || "")
        ) {
          return {};
        }

        throw error;
      }
    }

    return localRead(collection).find(item => item.id === id) || {};
  },


  async set(collection, id, object) {
    const data = { ...(object || {}) };

    if (USE_FIREBASE) {
      const path =
        `${collectionPath(collection)}/${encodeURIComponent(id)}`;

      const params = new URLSearchParams({
        key: FB.apiKey
      });

      for (const key of Object.keys(data)) {
        if (key !== "id" && data[key] !== undefined) {
          params.append("updateMask.fieldPaths", key);
        }
      }

      await firestoreRequest(`${path}?${params.toString()}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(toFirestoreDocument(data))
      });

      return;
    }

    const records = localRead(collection);
    const index = records.findIndex(item => item.id === id);

    if (index < 0) {
      records.push({ id, ...data });
    } else {
      records[index] = { ...records[index], ...data };
    }

    localStorage.setItem(collection, JSON.stringify(records));
  },


  async del(collection, id) {
    if (USE_FIREBASE) {
      const path =
        `${collectionPath(collection)}/${encodeURIComponent(id)}`;

      await firestoreRequest(firestoreUrl(path), {
        method: "DELETE"
      });

      return;
    }

    const remaining = localRead(collection).filter(item => item.id !== id);
    localStorage.setItem(collection, JSON.stringify(remaining));
  }

};
