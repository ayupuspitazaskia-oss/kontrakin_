// WEBSITE PENYEWA - dipakai semua halaman penyewa (data-page pada <body>)
const PAGE = document.body.dataset.page;
const params = new URLSearchParams(location.search);
const HOME = "k0ntrakin2.html";
let currentUser = get("kontrakinUser");
let searchPage = 0, promoPage = 0, promoList = [], searchResults = [], selectedId = null, toastTimer;

if (document.body.dataset.auth && !currentUser) location.replace(HOME + "?login=1");

const props = getProps;
const favorites = () => get("kontrakinFavorites", []);
const setText = (id, t) => { const el = $("#" + id); if (el) el.textContent = t; };

function toast(m) {
  const el = $("#toast");
  el.textContent = m;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}

function updateAuthUI() {
  $$(".guest-only").forEach((el) => el.classList.toggle("hidden", !!currentUser));
  $$(".tenant-only").forEach((el) => el.classList.toggle("hidden", !currentUser));
  if (!currentUser) return;
  const ini = (currentUser.name || "P").trim().charAt(0).toUpperCase();
  setText("profileAvatar", ini); setText("profileLargeAvatar", ini);
  setText("profileName", currentUser.name.split(" ")[0]);
  ["menuUserName", "profileFullName", "profileDetailName"].forEach((i) => setText(i, currentUser.name));
  ["menuUserEmail", "profileFullEmail", "profileDetailEmail"].forEach((i) => setText(i, currentUser.email));
}

// KARTU KONTRAKAN (tanpa tombol sewa; pengajuan sewa dimulai dari halaman detail)
function propertyCard(p) {
  const saved = favorites().includes(p.id);
  const rented = p.status === "Disewa";
  return `<article class="property-card">
    <div class="property-photo">
      <img src="${esc(p.image)}" alt="${esc(p.name)}" onerror="this.style.display='none'">
      ${rented ? `<span class="photo-label rented">DISEWA</span>` : p.discount ? `<span class="photo-label">SALE ${p.discount}%</span>` : ""}
      <button class="favorite-btn ${saved ? "saved" : ""}" data-action="favorite" data-id="${p.id}" aria-label="Simpan favorit">${saved ? "♥" : "♡"}</button>
    </div>
    <div class="property-body">
      <div class="property-location">⌖ ${esc(p.area)}</div>
      <h3 class="property-title">${esc(p.name)}</h3>
      <div class="property-meta"><span>▣ ${p.rooms} kamar</span><span>♧ ${p.baths} kamar mandi</span><span>${esc(p.size)}</span></div>
      <div class="price-row">
        <div class="price">${p.discount ? `<span class="old-price">${money(p.price)}</span>` : ""}${money(discounted(p))}<small>/ bulan</small></div>
        ${p.discount ? `<span class="discount">-${p.discount}%</span>` : ""}
      </div>
      <div class="card-actions"><button class="btn btn-outline" data-action="detail" data-id="${p.id}">Lihat detail</button></div>
    </div></article>`;
}

const fill = (sel, items, fn) => { const el = $(sel); if (el) el.innerHTML = items.map(fn).join(""); };

function renderFeatured() { fill("#homeFeatured", props().slice(0, 3), propertyCard); }

function renderSearch() {
  const q = $("#searchInput").value.toLowerCase().trim(), area = $("#areaFilter").value, sort = $("#sortFilter").value;
  searchResults = props().filter((p) => (p.name + " " + p.area).toLowerCase().includes(q) && (!area || p.area === area));
  if (sort === "low") searchResults.sort((a, b) => discounted(a) - discounted(b));
  if (sort === "high") searchResults.sort((a, b) => discounted(b) - discounted(a));
  const total = Math.max(1, Math.ceil(searchResults.length / 5));
  searchPage = Math.min(searchPage, total - 1);
  $("#resultCount").textContent = `${searchResults.length} kontrakan ditemukan`;
  $("#slideLabel").textContent = `${searchPage + 1} / ${total}`;
  $("#prevSlide").disabled = searchPage === 0;
  $("#nextSlide").disabled = searchPage >= total - 1;
  $("#searchGrid").innerHTML = searchResults.slice(searchPage * 5, searchPage * 5 + 5).map(propertyCard).join("") ||
    `<div class="empty-state" style="grid-column:1/-1"><h3>Kontrakan tidak ditemukan</h3><p>Coba kata kunci atau daerah lainnya.</p></div>`;
}

function renderFavorites() {
  const items = props().filter((p) => favorites().includes(p.id));
  $("#favoritesGrid").innerHTML = items.map(propertyCard).join("");
  $("#emptyFavorites").classList.toggle("hidden", items.length > 0);
}

function renderPromos() {
  const q = $("#promoSearch").value.toLowerCase().trim(), sort = $("#promoSort").value;
  promoList = props().filter((p) => p.discount > 0 && (p.name + " " + p.area).toLowerCase().includes(q));
  if (sort === "low") promoList.sort((a, b) => discounted(a) - discounted(b));
  if (sort === "high") promoList.sort((a, b) => discounted(b) - discounted(a));
  if (sort === "disc") promoList.sort((a, b) => b.discount - a.discount);
  const total = Math.max(1, Math.ceil(promoList.length / 5));
  promoPage = Math.min(promoPage, total - 1);
  $("#promoCount").textContent = `${promoList.length} promo ditemukan`;
  $("#promoLabel").textContent = `${promoPage + 1} / ${total}`;
  $("#promoPrev").disabled = promoPage === 0;
  $("#promoNext").disabled = promoPage >= total - 1;
  $("#promoGrid").innerHTML = promoList.slice(promoPage * 5, promoPage * 5 + 5).map(propertyCard).join("") ||
    `<div class="empty-state" style="grid-column:1/-1"><h3>Promo tidak ditemukan</h3><p>Coba kata kunci lainnya.</p></div>`;
}

function renderAll() {
  updateAuthUI();
  ({ home: renderFeatured, search: renderSearch, favorites: renderFavorites, promo: renderPromos })[PAGE]?.();
}

// DETAIL KONTRAKAN
function openDetail(id) {
  const p = props().find((x) => x.id === Number(id));
  if (!p) return;
  selectedId = p.id;
  const rented = p.status === "Disewa";
  $("#detailContent").innerHTML = `
    <div class="detail-visual"><img src="${esc(p.image)}" alt="${esc(p.name)}" onerror="this.style.display='none'"></div>
    <div class="property-location">⌖ ${esc(p.area)}</div>
    <h2>${esc(p.name)}</h2>
    <p>${esc(p.desc)}</p>
    <div class="detail-facts"><span>▣ ${p.rooms} kamar tidur</span><span>♧ ${p.baths} kamar mandi</span><span>${esc(p.size)}</span><span>Status: ${p.status}</span></div>
    <div class="detail-price">${money(discounted(p))} / bulan ${p.discount ? `<span class="discount">Diskon ${p.discount}%</span>` : ""}</div>
    <p>${p.discount ? `Harga awal ${money(p.price)}. Potongan ${p.discount}% = ${money(p.price - discounted(p))}.` : "Harga sesuai informasi kontrakan."}</p>
    <div class="card-actions">
      <button class="btn btn-outline" data-action="favorite" data-id="${p.id}">${favorites().includes(p.id) ? "♥ Hapus favorit" : "♡ Tambah favorit"}</button>
      ${rented ? `<button class="btn btn-primary" disabled>Sudah disewa</button>` : `<button class="btn btn-primary" data-action="rent" data-id="${p.id}">Ajukan sewa</button>`}
    </div>`;
  $("#detailModal").classList.remove("hidden");
}

// MODAL LOGIN & REGISTRASI (satu pop-up)
function openAuth(mode = "login") {
  $("#detailModal").classList.add("hidden");
  $("#authModal").classList.remove("hidden");
  setAuthTab(mode);
}
function setAuthTab(mode) {
  const reg = mode === "register";
  $("#registerForm").classList.toggle("hidden", !reg);
  $("#loginForm").classList.toggle("hidden", reg);
  $$(".auth-tab").forEach((b) => b.classList.toggle("active", b.dataset.authTab === mode));
  $("#authTitle").textContent = reg ? "Buat akun Kontrakin" : "Login ke Kontrakin";
  $("#authSubtitle").textContent = reg ? "Daftar terlebih dahulu untuk menggunakan fitur penyewa." : "Masuk menggunakan akun yang sudah terdaftar.";
}

// FORMULIR SEWA: tanggal mulai + durasi -> tanggal akhir otomatis
function addMonths(s, m) {
  const d = new Date(s + "T00:00:00"), day = d.getDate();
  d.setMonth(d.getMonth() + m);
  if (d.getDate() !== day) d.setDate(0);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function updateEnd() {
  const f = $("#rentForm").elements, m = parseInt(f.duration.value);
  f.endView.value = f.startDate.value && m ? fmtDate(addMonths(f.startDate.value, m)) : "";
}
function renderRent() {
  const p = props().find((x) => x.id === Number(params.get("id")));
  const f = $("#rentForm");
  if (!p || p.status === "Disewa") {
    $("#rentPropertySummary").innerHTML = `<div class="empty-state"><h3>${p ? "Kontrakan sudah disewa" : "Kontrakan belum dipilih"}</h3><p>Pilih kontrakan yang masih tersedia dari katalog.</p><a class="btn btn-primary" href="k0ntrakin2-katalog.html">Cari kontrakan</a></div>`;
    f.classList.add("hidden");
    return;
  }
  $("#rentPropertySummary").innerHTML = `<div class="rent-summary"><div class="mini-photo"><img src="${esc(p.image)}" alt="" onerror="this.style.display='none'"></div><div><h3>${esc(p.name)}</h3><p>${esc(p.area)}</p><strong>${money(discounted(p))} / bulan</strong></div></div>`;
  f.dataset.propertyId = p.id;
  f.elements.name.value = currentUser.name;
  f.elements.email.value = currentUser.email;
  f.elements.startDate.min = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

// PEMBAYARAN: unggah bukti transfer -> menunggu persetujuan admin -> kontrakan Disewa setelah disetujui
const OPEN = ["Menunggu pembayaran", "Menunggu persetujuan"];

// Foto bukti diperkecil agar muat di penyimpanan browser
function readImage(file, max = 800, q = 0.72) {
  return new Promise((ok, no) => {
    const r = new FileReader();
    r.onload = () => {
      const i = new Image();
      i.onload = () => {
        const s = Math.min(1, max / Math.max(i.width, i.height)), c = document.createElement("canvas");
        c.width = Math.round(i.width * s); c.height = Math.round(i.height * s);
        c.getContext("2d").drawImage(i, 0, 0, c.width, c.height);
        ok(c.toDataURL("image/jpeg", q));
      };
      i.onerror = no; i.src = r.result;
    };
    r.onerror = no; r.readAsDataURL(file);
  });
}

function renderPaymentMain() {
  const all = getBookings(), P = props(), mail = currentUser.email;
  let changed = false;
  all.forEach((b) => {
    if (b.userEmail === mail && OPEN.includes(b.status) && P.find((p) => p.id === b.propertyId)?.status === "Disewa") {
      b.status = "Dibatalkan"; changed = true;
      toast("Kontrakan sudah disewa penyewa lain. Pengajuanmu dibatalkan.");
    }
  });
  if (changed) saveBookings(all);
  const pending = all.find((b) => b.userEmail === mail && b.status === "Menunggu pembayaran");
  const waiting = all.some((b) => b.userEmail === mail && b.status === "Menunggu persetujuan");
  const mine = all.some((b) => b.userEmail === mail && b.method);
  const box = $("#paymentContent");
  if (pending) {
    box.innerHTML = `<div class="payment-summary">
        <h3>${esc(pending.propertyName)}</h3>
        <p>${esc(pending.area)} · ${esc(pending.duration)}</p>
        <p>${fmtDate(pending.startDate)} s.d. ${fmtDate(pending.endDate)}</p>
        <div class="payment-total">${money(pending.total)}</div>
        <small>Nominal sesuai harga bulanan × durasi sewa.</small>
      </div>
      <form class="form-card payment-form" id="paymentForm">
        <h2>Pembayaran</h2>
        <label>Nama penyewa <input value="${esc(pending.name)}" readonly></label>
        <label>Metode pembayaran
          <select name="method" required><option value="">Pilih metode</option><option>Transfer bank (simulasi)</option><option>QRIS (simulasi)</option><option>Tunai melalui pengelola (simulasi)</option></select>
        </label>
        <label>Nama pengirim <input name="sender" required placeholder="Nama pada bukti pembayaran"></label>
        <label>Bukti transfer <input name="proof" type="file" accept="image/*" required></label>
        <img id="proofPrev" class="proof-prev hidden" alt="Pratinjau bukti transfer">
        <div class="form-note">Ini hanya simulasi untuk prototype; tidak ada uang sungguhan yang diproses. Setelah bukti dikirim, admin akan memeriksa dan menyetujui pembayaran. Status kontrakan menjadi Disewa setelah disetujui.</div>
        <button class="btn btn-primary full-button" type="submit">Kirim bukti pembayaran</button>
      </form>`;
  } else if (waiting) {
    box.innerHTML = `<div class="empty-state"><div>⏳</div><h3>Menunggu persetujuan admin</h3><p>Bukti pembayaranmu sudah dikirim. Kontrakan akan berstatus Disewa setelah admin menyetujui pembayaran.</p><a class="btn btn-primary" href="k0ntrakin2-katalog.html">Cari kontrakan lain</a></div>`;
  } else if (mine) {
    box.innerHTML = `<div class="form-note">Tidak ada pembayaran yang menunggu. Bukti pembayaranmu ada di bawah.</div>`;
  } else {
    box.innerHTML = `<div class="empty-state"><div>▤</div><h3>Belum ada pembayaran</h3><p>Ajukan sewa dari halaman detail kontrakan terlebih dahulu.</p><a class="btn btn-primary" href="k0ntrakin2-katalog.html">Cari kontrakan</a></div>`;
  }
}

// Bukti & detail transaksi: tersimpan permanen, tetap tampil walau pindah halaman
function receipt(b) {
  const cls = b.status === "Lunas" ? "success" : b.status === "Menunggu persetujuan" ? "pending" : "rejected";
  const rows = [["Nama penyewa", b.name], ["Kontrakan", `${b.propertyName} (${b.area})`], ["Periode sewa", `${fmtDate(b.startDate)} s.d. ${fmtDate(b.endDate)} (${b.duration})`],
    ["Metode pembayaran", b.method], ["Nama pengirim", b.sender || "-"], ["Waktu pembayaran", b.paidAt || b.createdAt || "-"]];
  return `<div class="receipt ${b.status === "Dibatalkan" ? "void" : ""}">
    <div class="receipt-head"><div><small>Bukti pembayaran</small><strong>${esc(trxOf(b))}</strong></div><span class="status ${cls}">${esc(b.status === "Lunas" ? "Disetujui" : b.status)}</span></div>
    <dl>${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
    ${b.status === "Lunas" ? `<p class="receipt-ok">✓ Pembayaran telah disetujui admin. Kontrakan ini resmi kamu sewa.</p>` : ""}
    ${b.proof ? `<div class="receipt-proof"><span>Bukti transfer</span><img src="${esc(b.proof)}" alt="Bukti transfer"></div>` : ""}
    <div class="receipt-total"><span>Total dibayar</span><strong>${money(b.total)}</strong></div></div>`;
}
function renderPayments() {
  renderPaymentMain();
  const mine = getBookings().filter((b) => b.userEmail === currentUser.email && b.method).reverse();
  $("#paymentHistory").classList.toggle("hidden", !mine.length);
  $("#historyList").innerHTML = mine.map(receipt).join("");
}

// KLIK
document.addEventListener("click", (e) => {
  const act = e.target.closest("[data-action]");
  if (act) {
    const a = act.dataset.action, id = Number(act.dataset.id);
    if (a === "open-auth") openAuth(act.dataset.mode || "login");
    if (a === "close-auth") $("#authModal").classList.add("hidden");
    if (a === "close-detail") $("#detailModal").classList.add("hidden");
    if (a === "detail") openDetail(id);
    if (a === "rent") {
      if (!currentUser) { openAuth("login"); toast("Login terlebih dahulu untuk mengajukan sewa."); }
      else location.href = "k0ntrakin2-sewa.html?id=" + id;
    }
    if (a === "favorite") {
      if (!currentUser) { openAuth("login"); toast("Login terlebih dahulu untuk menyimpan favorit."); return; }
      const arr = favorites(), has = arr.includes(id);
      set("kontrakinFavorites", has ? arr.filter((x) => x !== id) : [...arr, id]);
      toast(has ? "Dihapus dari favorit." : "Ditambahkan ke favorit.");
      renderAll();
      if (!$("#detailModal").classList.contains("hidden")) openDetail(id);
    }
    if (a === "logout") {
      currentUser = null;
      localStorage.removeItem("kontrakinUser");
      if (document.body.dataset.auth) location.href = HOME; else { updateAuthUI(); toast("Kamu berhasil logout."); }
    }
  }
  const tab = e.target.closest("[data-auth-tab]");
  if (tab) setAuthTab(tab.dataset.authTab);
  if (!e.target.closest("#profileWrap")) $("#profileMenu").classList.add("hidden");
});

$("#registerForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(e.currentTarget)), users = get("kontrakinUsers", []);
  if (users.some((u) => u.email.toLowerCase() === d.email.toLowerCase())) { toast("Email sudah terdaftar. Silakan login."); setAuthTab("login"); return; }
  users.push({ name: d.name.trim(), email: d.email.trim(), password: d.password });
  set("kontrakinUsers", users);
  e.currentTarget.reset();
  setAuthTab("login");
  $("#loginForm [name=email]").value = d.email;
  toast("Registrasi berhasil. Silakan login dengan akunmu.");
});

// Pesan notifikasi di dalam form (benar / salah)
function authMsg(form, text, ok) {
  let el = form.querySelector(".auth-msg");
  if (!el) { el = document.createElement("p"); el.className = "auth-msg"; form.querySelector("button[type=submit]").before(el); }
  el.textContent = text; el.className = "auth-msg " + (ok ? "ok" : "bad");
}
function clearAuthMsg(form) { form.querySelector(".auth-msg")?.remove(); }

$("#loginForm").addEventListener("input", (e) => clearAuthMsg(e.currentTarget));
$("#loginForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(e.currentTarget)), users = get("kontrakinUsers", []);
  const form = e.currentTarget;
  const byEmail = users.find((u) => u.email.toLowerCase() === d.email.trim().toLowerCase());
  if (!byEmail || byEmail.password !== d.password) { authMsg(form, "✕ Email atau password salah. Silakan coba lagi.", false); return; }
  authMsg(form, "✓ Email dan password benar. Login berhasil!", true);
  setTimeout(() => {
    currentUser = { name: byEmail.name, email: byEmail.email };
    set("kontrakinUser", currentUser);
    $("#authModal").classList.add("hidden");
    form.reset(); clearAuthMsg(form);
    renderAll();
    if (PAGE === "payment") renderPayments();
    toast("Login berhasil. Selamat datang, " + byEmail.name + "!");
  }, 700);
});

// Form sewa
$("#rentForm")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(e.currentTarget));
  const p = props().find((x) => x.id === Number(e.currentTarget.dataset.propertyId));
  if (!p || p.status === "Disewa") { toast("Kontrakan tidak tersedia."); return; }
  const months = parseInt(d.duration), all = getBookings();
  if (all.some((x) => x.userEmail === currentUser.email && x.propertyId === p.id && x.status === "Menunggu persetujuan")) {
    toast("Pembayaranmu untuk kontrakan ini masih menunggu persetujuan admin."); setTimeout(() => (location.href = "k0ntrakin2-pembayaran.html"), 1200); return;
  }
  all.push({
    id: Date.now(), userEmail: currentUser.email, name: d.name, phone: d.phone,
    propertyId: p.id, propertyName: p.name, area: p.area, duration: d.duration,
    startDate: d.startDate, endDate: addMonths(d.startDate, months),
    total: discounted(p) * months, createdAt: new Date().toLocaleDateString("id-ID"),
    status: "Menunggu pembayaran", method: "",
  });
  saveBookings(all);
  location.href = "k0ntrakin2-pembayaran.html";
});
$("#rentForm")?.elements.startDate.addEventListener("change", updateEnd);
$("#rentForm")?.elements.duration.addEventListener("change", updateEnd);

// Kirim bukti transfer -> status "Menunggu persetujuan" (kontrakan baru Disewa setelah admin menyetujui)
document.addEventListener("change", async (e) => {
  if (e.target.name !== "proof") return;
  const img = $("#proofPrev"), file = e.target.files[0];
  if (!file) { img.classList.add("hidden"); return; }
  if (!file.type.startsWith("image/")) { e.target.value = ""; img.classList.add("hidden"); return toast("Bukti transfer harus berupa gambar."); }
  try { img.src = await readImage(file); img.classList.remove("hidden"); } catch { toast("Gambar tidak dapat dibaca."); }
});
document.addEventListener("submit", async (e) => {
  if (e.target.id !== "paymentForm") return;
  e.preventDefault();
  const form = e.target, d = Object.fromEntries(new FormData(form)), file = form.elements.proof.files[0];
  if (!file || !file.type.startsWith("image/")) return toast("Unggah bukti transfer berupa gambar.");
  let proof;
  try { proof = await readImage(file); } catch { return toast("Gambar tidak dapat dibaca."); }
  const all = getBookings();
  const b = all.find((x) => x.userEmail === currentUser.email && x.status === "Menunggu pembayaran");
  if (!b) return;
  const p = props().find((x) => x.id === b.propertyId);
  if (!p || p.status === "Disewa") { renderPayments(); return; }
  Object.assign(b, { method: d.method, sender: d.sender.trim(), proof, status: "Menunggu persetujuan", paidAt: new Date().toLocaleString("id-ID"),
    trxId: "TRX-" + new Date().toISOString().slice(0, 10).replace(/-/g, "") + "-" + String(b.id).slice(-4) });
  if (!saveBookings(all)) return toast("Penyimpanan penuh. Gunakan gambar yang lebih kecil.");
  toast("Bukti pembayaran terkirim. Menunggu persetujuan admin.");
  renderPayments();
});

// Katalog
if (PAGE === "search") {
  const areas = [...new Set(props().map((p) => p.area))];
  areas.forEach((a) => { const o = document.createElement("option"); o.value = o.textContent = a; $("#areaFilter").append(o); });
  ["#searchInput", "#areaFilter", "#sortFilter"].forEach((s) => $(s).addEventListener("input", () => { searchPage = 0; renderSearch(); }));
  $("#prevSlide").addEventListener("click", () => { if (searchPage > 0) { searchPage--; renderSearch(); } });
  $("#nextSlide").addEventListener("click", () => { if (searchPage < Math.ceil(searchResults.length / 5) - 1) { searchPage++; renderSearch(); } });
}

// Promo
if (PAGE === "promo") {
  ["#promoSearch", "#promoSort"].forEach((q) => $(q).addEventListener("input", () => { promoPage = 0; renderPromos(); }));
  $("#promoPrev").addEventListener("click", () => { if (promoPage > 0) { promoPage--; renderPromos(); } });
  $("#promoNext").addEventListener("click", () => { if (promoPage < Math.ceil(promoList.length / 5) - 1) { promoPage++; renderPromos(); } });
}

$("#menuToggle").addEventListener("click", () => $("#mainNav").classList.toggle("open"));
$("#profileButton").addEventListener("click", () => $("#profileMenu").classList.toggle("hidden"));
$$(".modal-backdrop").forEach((b) => b.addEventListener("click", (e) => { if (e.target === b) b.classList.add("hidden"); }));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") { $$(".modal-backdrop").forEach((m) => m.classList.add("hidden")); $("#profileMenu").classList.add("hidden"); } });

renderAll();
if (PAGE === "rent" && currentUser) renderRent();
if (PAGE === "payment" && currentUser) renderPayments();
if (PAGE === "profile") updateAuthUI();
if (params.get("login") && !currentUser) { openAuth("login"); toast("Silakan login atau registrasi untuk melanjutkan."); }
