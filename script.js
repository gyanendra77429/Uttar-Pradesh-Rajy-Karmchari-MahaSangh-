
/* ===================== script.js ===================== */
/* index.html + admin.html dono ke liye */

/* ---------- 1. CONFIG ---------- */
const CONFIG = {
  ADMIN_PASSWORD: "etawah@2026",

  FIREBASE: {
    projectId: "mahasangh-etawah",
    apiKey: "AIzaSyBJ2hhV7EQBpMRIfxSDTn0o60EC1puK2UQ"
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
    social: {
      WhatsApp: "https://wa.me/918273278648"
    }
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


/* ---------- 2. HELPERS ---------- */

const $ = s => document.querySelector(s);

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
}[c]));

const PH = "data:image/svg+xml," + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#e2e8f0"/><circle cx="50" cy="38" r="16" fill="#94a3b8"/><path d="M18 90c4-22 20-30 32-30s28 8 32 30z" fill="#94a3b8"/></svg>'
);

document.addEventListener("error", e => {
  const t = e.target;
  if (t.tagName === "IMG" && !t.dataset.f) {
    t.dataset.f = "1";
    t.src = PH;
  }
}, true);

const imgTag = (src, cls, alt) =>
  `<img src="${esc(src || PH)}" alt="${esc(alt)}" class="${esc(cls)}" loading="lazy">`;

function toast(m) {
  const t = document.createElement("div");
  t.textContent = m;
  t.className = "fixed bottom-5 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg z-50 text-sm max-w-[90%]";
  document.body.append(t);
  setTimeout(() => t.remove(), m.length > 40 ? 9000 : 3500);
}

const fail = e => {
  console.error(e);
  toast("❌ " + String((e && e.message) || e).slice(0, 180));
};

const fbOk = async r => {
  if (!r.ok) {
    const j = await r.json().catch(() => ({}));
    throw new Error((j.error && j.error.message) || "HTTP " + r.status);
  }
};


/* ---------- 3. FIREBASE DATABASE ---------- */

const FB = CONFIG.FIREBASE;
const useFB = !!(FB.projectId && FB.apiKey);

const FB_URL =
  `https://firestore.googleapis.com/v1/projects/${FB.projectId}/databases/(default)/documents`;

const toF = o => ({
  fields: Object.fromEntries(
    Object.entries(o).map(([k, v]) => [
      k,
      { stringValue: String(v ?? "") }
    ])
  )
});

// Firestore ke alag-alag data types padhne ke liye
function decodeF(v) {
  if ("stringValue" in v) return v.stringValue;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return v.doubleValue;
  if ("booleanValue" in v) return v.booleanValue;
  if ("nullValue" in v) return null;

  if ("arrayValue" in v) {
    return (v.arrayValue.values || []).map(decodeF);
  }

  if ("mapValue" in v) {
    return Object.fromEntries(
      Object.entries(v.mapValue.fields || {}).map(([k, val]) => [
        k,
        decodeF(val)
      ])
    );
  }

  return "";
}

const fromF = d => ({
  id: d.name.split("/").pop(),
  ...Object.fromEntries(
    Object.entries(d.fields || {}).map(([k, v]) => [k, decodeF(v)])
  )
});

const ls = k => {
  try {
    return JSON.parse(localStorage.getItem(k) || "[]");
  } catch {
    return [];
  }
};

const DB = {

  async list(col) {
    let rows;

    if (useFB) {
      const r = await fetch(
        `${FB_URL}/${col}?key=${FB.apiKey}&pageSize=300`
      );
      await fbOk(r);
      const j = await r.json();
      rows = (j.documents || []).map(fromF);
    } else {
      rows = ls(col);
    }

    return rows.sort(
      col === "team"
        ? (a, b) => Number(a.ord || 0) - Number(b.ord || 0)
        : (a, b) => Number(b.ts || 0) - Number(a.ts || 0)
    );
  },

  async add(col, obj) {
    obj = { ...obj, ts: Date.now() };

    if (useFB) {
      const r = await fetch(
        `${FB_URL}/${col}?key=${FB.apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(toF(obj))
        }
      );
      await fbOk(r);
    } else {
      const a = ls(col);
      a.push({ id: "i" + obj.ts, ...obj });
      localStorage.setItem(col, JSON.stringify(a));
    }
  },

  async get(col, id) {
    if (useFB) {
      const r = await fetch(
        `${FB_URL}/${col}/${id}?key=${FB.apiKey}`
      );
      if (r.status === 404) return {};
      await fbOk(r);
      const j = await r.json();
      return j.fields ? fromF(j) : {};
    }

    return ls(col).find(x => x.id === id) || {};
  },

  async set(col, id, obj) {
    if (useFB) {
      const m = Object.keys(obj)
        .map(k => "updateMask.fieldPaths=" + encodeURIComponent(k))
        .join("&");

      const r = await fetch(
        `${FB_URL}/${col}/${id}?key=${FB.apiKey}&${m}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(toF(obj))
        }
      );

      await fbOk(r);
    } else {
      const a = ls(col);
      const i = a.findIndex(x => x.id === id);

      if (i < 0) {
        a.push({ id, ...obj });
      } else {
        a[i] = { ...a[i], ...obj };
      }

      localStorage.setItem(col, JSON.stringify(a));
    }
  },

  async del(col, id) {
    if (useFB) {
      const r = await fetch(
        `${FB_URL}/${col}/${id}?key=${FB.apiKey}`,
        { method: "DELETE" }
      );
      await fbOk(r);
    } else {
      localStorage.setItem(
        col,
        JSON.stringify(ls(col).filter(x => x.id !== id))
      );
    }
  }
};

const fmtDate = ts =>
  new Date(Number(ts)).toLocaleDateString("hi-IN");


/* ---------- 4. IMAGE RESIZE ---------- */

function readImg(file, max, type) {
  return new Promise((res, rej) => {
    const im = new Image();
    const fr = new FileReader();

    fr.onload = () => {
      im.onload = () => {
        const k = Math.min(
          1,
          max / Math.max(im.width, im.height)
        );

        const c = document.createElement("canvas");
        c.width = Math.round(im.width * k);
        c.height = Math.round(im.height * k);

        const x = c.getContext("2d");

        if (type === "image/jpeg") {
          x.fillStyle = "#fff";
          x.fillRect(0, 0, c.width, c.height);
        }

        x.drawImage(im, 0, 0, c.width, c.height);
        res(c.toDataURL(type, 0.82));
      };

      im.onerror = rej;
      im.src = fr.result;
    };

    fr.onerror = rej;
    fr.readAsDataURL(file);
  });
}


/* ---------- 5. SITE SETTINGS ---------- */

async function getSite() {
  const s = { ...CONFIG.adhyaksh };
  const saved = await DB.get("settings", "site");

  Object.entries(saved).forEach(([k, v]) => {
    if (v) s[k] = v;
  });

  return s;
}

const A = {
  team: [],
  pend: {},
  editId: null
};


/* ---------- 6. PUBLIC WEBSITE ---------- */

async function loadNews() {
  const n = await DB.list("news");

  $("#ticker").innerHTML =
    (n.length ? n : CONFIG.defaultNews)
      .map(x => `<span class="mx-8">📢 ${esc(x.text)}</span>`)
      .join("");
}

async function loadGallery() {
  const g = await DB.list("gallery");

  $("#galleryGrid").innerHTML =
    (g.length ? g.slice(0, 24) : CONFIG.defaultGallery)
      .map(x => `
        <figure class="relative overflow-hidden rounded-xl cursor-zoom-in">
          ${imgTag(x.url, "w-full h-36 sm:h-52 object-cover", x.caption)}
          <figcaption class="absolute bottom-0 inset-x-0 bg-black/55 text-white text-xs p-1.5">
            ${esc(x.caption)}
          </figcaption>
        </figure>
      `)
      .join("");
}

async function loadSite() {
  const s = await getSite();

  $("#hPhoto").src = s.photo || PH;
  $("#hName").textContent = s.name || "";
  $("#hTitle").textContent =
    (s.title || "") + " – उ.प्र. राज्य कर्मचारी महासंघ, इटावा";
  $("#hMsg").textContent = s.msg || "";

  if (s.logo) $("#logo").src = s.logo;
}

async function loadTeam() {
  const t = await DB.list("team");

  $("#teamGrid").innerHTML =
    (t.length ? t : CONFIG.team)
      .map(m => `
        <div class="card p-3 text-center">
          ${imgTag(m.photo, "w-24 h-24 sm:w-28 sm:h-28 mx-auto rounded-full object-cover", m.name)}
          <h3 class="mt-2 font-bold text-sm sm:text-base">${esc(m.name)}</h3>
          <p class="text-xs sm:text-sm text-orange-600 font-semibold">${esc(m.role)}</p>
        </div>
      `)
      .join("");
}

function initHome() {
  const c = CONFIG.contact;

  $("#demandGrid").innerHTML =
    CONFIG.demands.map(d => `
      <div class="card p-4 border-l-4 border-orange-500">
        <div class="text-2xl">${d.i}</div>
        <h3 class="font-bold text-blue-900 mt-1">${esc(d.t)}</h3>
        <p class="text-sm text-slate-600 mt-1">${esc(d.d)}</p>
      </div>
    `).join("");

  $("#dlList").innerHTML =
    CONFIG.downloads.map(d => `
      <a href="${esc(d.url)}" target="_blank" rel="noopener" class="card flex items-center gap-3 p-4">
        <span class="text-2xl">📄</span>
        <span class="flex-1 font-semibold">${esc(d.t)}</span>
        <span class="text-blue-700 text-sm font-bold">⬇ डाउनलोड</span>
      </a>
    `).join("");

  $("#contactBox").innerHTML =
    `<p>📍 ${esc(c.address)}</p>` +
    c.phones.map(p => `
      <p>📞 <a class="text-blue-700 font-semibold" href="tel:${esc(p)}">${esc(p)}</a></p>
    `).join("") +
    `<p>✉️ <a class="text-blue-700 font-semibold" href="mailto:${esc(c.email)}">${esc(c.email)}</a></p>`;

  $("#social").innerHTML =
    Object.entries(c.social)
      .map(([k, v]) => `
        <a class="btn-ghost text-sm" href="${esc(v)}" target="_blank" rel="noopener">${esc(k)}</a>
      `)
      .join("");

  $("#yr").textContent = new Date().getFullYear();

  loadSite().catch(fail);
  loadTeam().catch(fail);
  loadNews().catch(fail);
  loadGallery().catch(fail);

  $("#menuBtn").onclick = () =>
    $("#nav").classList.toggle("hidden");

  $("#nav").onclick = e => {
    if (e.target.tagName === "A") {
      $("#nav").classList.add("hidden");
    }
  };

  $("#galleryGrid").onclick = e => {
    if (e.target.tagName === "IMG") {
      $("#lbImg").src = e.target.src;
      $("#lb").classList.remove("hidden");
      $("#lb").classList.add("flex");
    }
  };

  $("#lb").onclick = () => {
    $("#lb").classList.add("hidden");
    $("#lb").classList.remove("flex");
  };

  // Grievance form
  $("#gform").onsubmit = async e => {
    e.preventDefault();

    const f = e.target;
    const d = Object.fromEntries(new FormData(f));

    if (!/^[6-9]\d{9}$/.test(d.mobile)) {
      return toast("❌ सही 10 अंकों का मोबाइल नंबर डालें");
    }

    $("#gBtn").disabled = true;

    try {
      // File input ko text me galat save hone se rokna
      delete d.application;

      await DB.add("grievances", d);
      f.reset();
      toast("✅ आपकी समस्या दर्ज हो गई");
    } catch (err) {
      fail(err);
    }

    $("#gBtn").disabled = false;
  };
}


/* ---------- 7. ADMIN PANEL ---------- */

async function loadAdmin() {
  const [n, g, r, t] = await Promise.all([
    "news", "gallery", "grievances", "team"
  ].map(c => DB.list(c)));

  A.team = t;

  const row = (col, x, html) => `
    <div class="flex gap-2 items-start border-b py-2">
      ${html}
      <button data-del="${col}|${esc(x.id)}" class="text-red-600 px-2" aria-label="हटाएँ">🗑</button>
    </div>
  `;

  const empty =
    '<p class="text-sm text-slate-500">अभी कुछ नहीं है।</p>';

  $("#newsList").innerHTML =
    n.map(x => row(
      "news",
      x,
      `<p class="flex-1 text-sm">${esc(x.text)}</p>`
    )).join("") || empty;

  $("#galList").innerHTML =
    g.map(x => row(
      "gallery",
      x,
      `${imgTag(x.url, "w-14 h-14 rounded object-cover", x.caption)}
       <p class="flex-1 text-sm">${esc(x.caption)}</p>`
    )).join("") || empty;

  $("#gList").innerHTML =
    r.map(x => row(
      "grievances",
      x,
      `<div class="flex-1 text-sm">
        <b>${esc(x.employeeName || x.name || "")}</b>
        • ${esc(x.department || x.dept || "")}<br>
        पद: ${esc(x.designation || "")}
        • तहसील: ${esc(x.tehsil || "")}
        • ब्लॉक: ${esc(x.block || "")}<br>
        📞 <a class="text-blue-700" href="tel:${esc(x.mobile)}">${esc(x.mobile)}</a>
        • ${fmtDate(x.ts)}
        <p class="mt-1 bg-slate-50 p-2 rounded">
          ${esc(x.issueType || x.issue || "")}
        </p>
      </div>`
    )).join("") || empty;

  $("#teamList").innerHTML =
    t.map(x => row(
      "team",
      x,
      `${imgTag(x.photo, "w-14 h-14 rounded-full object-cover", x.name)}
       <div class="flex-1 text-sm">
         <b>${esc(x.name)}</b><br>
         <span class="text-orange-600">${esc(x.role)}</span>
       </div>
       <button data-edit="${esc(x.id)}" class="px-2" aria-label="बदलें">✏️</button>`
    )).join("") ||
    '<button id="seed" class="btn-ghost text-sm text-blue-800">⬇ डिफ़ॉल्ट पदाधिकारी लोड करें (फिर नाम/फोटो बदलें)</button>';

  $("#gCount").textContent = r.length;
}

function initAdmin() {
  const ok = () => sessionStorage.getItem("adm") === "1";

  const show = () => {
    $("#login").classList.toggle("hidden", ok());
    $("#panel").classList.toggle("hidden", !ok());

    if (ok()) {
      loadAdmin().catch(fail);
      fillSite().catch(fail);
    }
  };

  $("#loginForm").onsubmit = e => {
    e.preventDefault();

    if ($("#pw").value === CONFIG.ADMIN_PASSWORD) {
      sessionStorage.setItem("adm", "1");
      show();
    } else {
      toast("❌ गलत पासवर्ड");
    }
  };

  $("#logout").onclick = () => {
    sessionStorage.removeItem("adm");
    show();
  };

  $("#warn").classList.toggle("hidden", useFB);

  const bind = (id, col) => {
    $(id).onsubmit = async e => {
      e.preventDefault();

      const f = e.target;

      try {
        await DB.add(col, Object.fromEntries(new FormData(f)));
        f.reset();
        toast("✅ जुड़ गया");
        loadAdmin().catch(fail);
      } catch (err) {
        fail(err);
      }
    };
  };

  bind("#newsForm", "news");

  // Gallery upload
  $("#galForm").onsubmit = async e => {
    e.preventDefault();

    const f = e.target;
    const files = [...$("#gFile").files];
    const cap = f.elements.caption.value;
    const btn = f.querySelector("button");

    if (!files.length) {
      return toast("❌ पहले फोटो चुनें");
    }

    btn.disabled = true;

    try {
      for (const [i, file] of files.entries()) {
        btn.textContent =
          `अपलोड हो रही है ${i + 1}/${files.length}…`;

        await DB.add("gallery", {
          url: await readImg(file, 800, "image/jpeg"),
          caption: cap
        });
      }

      f.reset();
      toast(`✅ ${files.length} फोटो जुड़ गईं`);
      loadAdmin().catch(fail);
    } catch (err) {
      fail(err);
    }

    btn.disabled = false;
    btn.textContent = "फोटो जोड़ें";
  };

  // Delete button
  document.addEventListener("click", async e => {
    const b = e.target.closest("[data-del]");

    if (!b || !ok()) return;

    if (!confirm("क्या आप इसे हटाना चाहते हैं?")) return;

    try {
      const [col, id] = b.dataset.del.split("|");
      await DB.del(col, id);
      toast("✅ हटा दिया गया");
      loadAdmin().catch(fail);
    } catch (err) {
      fail(err);
    }
  });

  // CSV export
  $("#csv").onclick = async () => {
    try {
      const r = await DB.list("grievances");

      const h = [
        "employeeName", "department", "designation",
        "tehsil", "block", "mobile", "issueType", "ts"
      ];

      const rows = [
        h,
        ...r.map(x => h.map(k =>
          k === "ts"
            ? new Date(Number(x.ts)).toLocaleString("hi-IN")
            : (x[k] || "")
        ))
      ];

      const csv = "\ufeff" + rows.map(a =>
        a.map(c => `"${String(c).replace(/"/g, '""')}"`).join(",")
      ).join("\n");

      const a = document.createElement("a");
      a.href = URL.createObjectURL(
        new Blob([csv], { type: "text/csv;charset=utf-8" })
      );
      a.download = "grievances.csv";
      a.click();
      URL.revokeObjectURL(a.href);
    } catch (err) {
      fail(err);
    }
  };

  // Logo + Adhyaksh photo
  const pick = (fileId, prevId, key, max, type) => {
    $(fileId).onchange = async e => {
      const f = e.target.files[0];
      if (!f) return;

      try {
        A.pend[key] = await readImg(f, max, type);
        $(prevId).src = A.pend[key];
      } catch {
        toast("❌ फोटो पढ़ी नहीं जा सकी");
      }
    };
  };

  pick("#logoFile", "#logoPrev", "logo", 300, "image/png");
  pick("#photoFile", "#photoPrev", "photo", 500, "image/jpeg");
  pick("#tFile", "#tPrev", "tphoto", 400, "image/jpeg");

  $("#siteForm").onsubmit = async e => {
    e.preventDefault();

    const d = Object.fromEntries(new FormData(e.target));

    if (A.pend.logo) d.logo = A.pend.logo;
    if (A.pend.photo) d.photo = A.pend.photo;

    try {
      await DB.set("settings", "site", d);

      A.pend.logo = null;
      A.pend.photo = null;

      toast("✅ सेव हो गया");
    } catch (err) {
      fail(err);
    }
  };

  // Team reset
  const teamReset = () => {
    A.editId = null;
    A.pend.tphoto = null;

    $("#teamForm").reset();
    $("#tPrev").src = PH;
    $("#tBtn").textContent = "पदाधिकारी जोड़ें";
    $("#tCancel").classList.add("hidden");
  };

  // Team add/update
  $("#teamForm").onsubmit = async e => {
    e.preventDefault();

    const d = Object.fromEntries(new FormData(e.target));

    if (A.pend.tphoto) d.photo = A.pend.tphoto;

    try {
      if (A.editId) {
        await DB.set("team", A.editId, d);
      } else {
        await DB.add("team", {
          ...d,
          photo: d.photo || "",
          ord: Date.now()
        });
      }

      teamReset();
      toast("✅ सेव हो गया");
      loadAdmin().catch(fail);
    } catch (err) {
      fail(err);
    }
  };

  $("#tCancel").onclick = teamReset;

  document.addEventListener("click", async e => {
    if (!ok()) return;

    const b = e.target.closest("[data-edit]");

    if (b) {
      const m = A.team.find(x => x.id === b.dataset.edit);
      if (!m) return;

      const f = $("#teamForm").elements;

      A.editId = m.id;
      A.pend.tphoto = null;
      $("#tFile").value = "";

      f.name.value = m.name;
      f.role.value = m.role;
      $("#tPrev").src = m.photo || PH;

      $("#tBtn").text
