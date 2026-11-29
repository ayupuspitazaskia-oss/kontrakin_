// ADMIN - dipakai semua halaman admin (data-view pada <body>)
const VIEW = document.body.dataset.view;
const LOGIN = "k0ntrakin2-admin-login.html", DASH = "k0ntrakin2-admin.html";
const SIZE = 5, Q = {}, PG = {}; // setiap halaman menampilkan 5 data
let me = get("kontrakinAdmin"), toastTimer, pendingImg = "";

if (VIEW === "login" ? me : !me) location.replace(me ? DASH : LOGIN);

const users = () => get("kontrakinUsers", []);
const badge = (t, c = "") => `<span class="badge ${c}">${esc(t)}</span>`;
const empty = (n, t) => `<tr><td colspan="${n}" class="empty">${t}</td></tr>`;
const status = (p) => (p.status === "Disewa" ? "Disewa" : "Tersedia");
const OPEN = ["Menunggu pembayaran", "Menunggu persetujuan"];

function toast(m) {
  const el = $("#toast");
  el.textContent = m; el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}

// Tabel dengan pencarian + pagination (5 data per halaman)
function table(key, rows, txt, rowFn, cols, msg) {
  const q = (Q[key] || "").toLowerCase().trim();
  const f = q ? rows.filter((r) => txt(r).toLowerCase().includes(q)) : rows;
  const pages = Math.max(1, Math.ceil(f.length / SIZE));
  PG[key] = Math.min(PG[key] || 1, pages);
  const part = f.slice((PG[key] - 1) * SIZE, PG[key] * SIZE);
  $("#tb-" + key).innerHTML = part.length ? part.map(rowFn).join("") : empty(cols, q ? "Data tidak ditemukan." : msg);
  $("#pg-" + key).innerHTML = `<span>${f.length} data</span><div>
    <button class="btn sm soft" data-act="pg" data-k="${key}" data-d="-1" ${PG[key] <= 1 ? "disabled" : ""}>←</button>
    <b>${PG[key]} / ${pages}</b>
    <button class="btn sm soft" data-act="pg" data-k="${key}" data-d="1" ${PG[key] >= pages ? "disabled" : ""}>→</button></div>`;
}

const payBadge = (s) => badge(s === "Lunas" ? "Disetujui" : s, s === "Lunas" ? "" : OPEN.includes(s) ? "warn" : "bad");
const paidList = () => [...getBookings()].reverse().filter((x) => x.method); // terbaru di atas

const R = {
  dashboard() {
    const b = getBookings(), P = getProps();
    const stats = [
      ["Total Kontrakan", P.length, "Properti terdaftar"],
      ["Total Penyewa", users().length, "Akun terdaftar"],
      ["Kontrakan Disewa", P.filter((p) => p.status === "Disewa").length, "Status Disewa"],
      ["Pembayaran", b.filter((x) => x.status === "Lunas").length, "Transaksi lunas"],
    ];
    $("#stats").innerHTML = stats.map(([l, v, s]) => `<div class="stat"><span>${l}</span><strong>${v}</strong><small>${s}</small></div>`).join("");
    table("recent", paidList(), (x) => `${x.name} ${x.propertyName} ${x.status}`,
      (x) => `<tr><td>${esc(x.name)}</td><td>${esc(x.propertyName)}</td><td>${esc(fmtDate(x.startDate))}</td><td>${payBadge(x.status)}</td></tr>`, 4, "Belum ada pembayaran.");
  },
  kontrakan() {
    // terbaru (id terbesar) di atas
    table("prop", [...getProps()].sort((a, b) => b.id - a.id), (p) => `${p.name} ${p.area} ${status(p)} ${p.size}`, (p) => `<tr>
      <td><img class="thumb" src="${esc(p.image)}" alt="${esc(p.name)}" onerror="this.style.visibility='hidden'"></td>
      <td><strong>${esc(p.name)}</strong></td><td>${esc(p.area)}</td>
      <td>${p.discount ? `<span class="old">${money(p.price)}</span>` : ""}${money(discounted(p))}</td>
      <td>${p.rooms}</td><td>${p.baths}</td><td>${esc(p.size)}</td>
      <td>${badge(status(p), status(p) === "Disewa" ? "warn" : "")}</td>
      <td><div class="actions">
        <button class="btn sm soft" data-act="detail-prop" data-id="${p.id}">Detail</button>
        <button class="btn sm soft" data-act="edit-prop" data-id="${p.id}">Edit</button>
        <button class="btn sm danger" data-act="del-prop" data-id="${p.id}">Hapus</button></div></td></tr>`, 9, "Belum ada data kontrakan.");
  },
  penyewa() {
    const b = getBookings();
    // penyewa terbaru mendaftar di atas
    table("tenant", [...users()].reverse(), (u) => `${u.name} ${u.email}`, (u) => {
      const mine = [...b].reverse().filter((k) => (k.userEmail || "").toLowerCase() === u.email.toLowerCase());
      const paid = mine.find((k) => k.status === "Lunas");
      return `<tr><td>${esc(u.name)}</td><td>${esc(u.email)}</td><td>${esc(mine[0]?.phone || "-")}</td><td>${esc(paid?.propertyName || "-")}</td></tr>`;
    }, 4, "Belum ada penyewa terdaftar.");
  },
  pembayaran() {
    table("pay", paidList(), (x) => `${trxOf(x)} ${x.name} ${x.propertyName} ${x.method} ${x.status}`, (x) => {
      let act = "-";
      if (x.status === "Menunggu persetujuan")
        act = `<div class="actions"><button class="btn sm primary" data-act="approve-pay" data-id="${x.id}">Setujui</button>
          <button class="btn sm danger" data-act="cancel-pay" data-id="${x.id}">Batalkan</button></div>`;
      else if (x.status === "Lunas")
        act = `<button class="btn sm danger" data-act="cancel-pay" data-id="${x.id}">Batalkan</button>`;
      return `<tr>
        <td class="trx">${esc(trxOf(x))}</td>
        <td>${esc(x.name)}<small>${esc(x.propertyName)}</small></td><td>${esc(x.method)}</td><td>${money(x.total)}</td>
        <td>${x.proof ? `<button class="btn sm soft" data-act="proof" data-id="${x.id}">Lihat</button>` : "-"}</td>
        <td>${payBadge(x.status)}</td><td>${act}</td></tr>`;
    }, 7, "Belum ada transaksi pembayaran.");
  },
  promo() {
    // promo terbaru diatur di atas
    const rows = getProps().filter((p) => p.discount > 0).sort((a, b) => (b.promoAt || 0) - (a.promoAt || 0) || b.id - a.id);
    table("promo", rows, (p) => `${p.name} ${p.area} ${p.discount}`, (p) => `<tr>
      <td>${esc(p.name)}<small>${esc(p.area)}</small></td><td>${p.discount}%</td><td>${money(discounted(p))}</td><td>${badge("Aktif")}</td>
      <td><div class="actions">
        <button class="btn sm soft" data-act="edit-promo" data-id="${p.id}">Edit</button>
        <button class="btn sm danger" data-act="del-promo" data-id="${p.id}">Hapus</button></div></td></tr>`, 5, "Belum ada promo aktif.");
  },
};
const render = () => R[VIEW]?.();
const done = (m) => { render(); toast(m); };

// Upload foto dari perangkat (diperkecil agar muat di penyimpanan browser)
function readImage(file) {
  return new Promise((ok, no) => {
    const r = new FileReader();
    r.onload = () => {
      const i = new Image();
      i.onload = () => {
        const s = Math.min(1, 900 / Math.max(i.width, i.height)), c = document.createElement("canvas");
        c.width = Math.round(i.width * s); c.height = Math.round(i.height * s);
        c.getContext("2d").drawImage(i, 0, 0, c.width, c.height);
        ok(c.toDataURL("image/jpeg", 0.78));
      };
      i.onerror = no; i.src = r.result;
    };
    r.onerror = no; r.readAsDataURL(file);
  });
}
const showPrev = (src) => { const el = $("#imgPrev"); el.src = src || ""; el.classList.toggle("hidden", !src); };

function openProp(id) {
  const p = getProps().find((x) => x.id === id) || {}, f = $("#propForm");
  f.reset();
  f.dataset.id = p.id || "";
  pendingImg = p.image || "";
  showPrev(pendingImg);
  $("#propTitle").textContent = p.id ? "Edit Kontrakan" : "Tambah Kontrakan";
  ["name", "area", "price", "rooms", "baths", "desc"].forEach((k) => (f.elements[k].value = p[k] ?? ""));
  f.elements.size.value = p.size ? parseInt(p.size) : "";
  f.elements.status.value = p.status === "Disewa" ? "Disewa" : "Tersedia";
  $("#propModal").classList.remove("hidden");
}

function openDetail(id) {
  const p = getProps().find((x) => x.id === id);
  if (!p) return;
  $("#detailBody").innerHTML = `
    <img class="detail-img" src="${esc(p.image)}" alt="${esc(p.name)}" onerror="this.style.display='none'">
    <h3>${esc(p.name)}</h3>
    <p class="sub" style="margin:4px 0 14px">⌖ ${esc(p.area)}</p>
    <table class="kv"><tbody>
      <tr><th>Harga / bulan</th><td>${p.discount ? `<span class="old">${money(p.price)}</span>` : ""}${money(discounted(p))}${p.discount ? ` (diskon ${p.discount}%)` : ""}</td></tr>
      <tr><th>Luas</th><td>${esc(p.size)}</td></tr>
      <tr><th>Kamar tidur</th><td>${p.rooms}</td></tr>
      <tr><th>Kamar mandi</th><td>${p.baths}</td></tr>
      <tr><th>Status</th><td>${badge(status(p), status(p) === "Disewa" ? "warn" : "")}</td></tr>
      <tr><th>Deskripsi</th><td>${esc(p.desc)}</td></tr>
    </tbody></table>`;
  $("#detailModal").classList.remove("hidden");
}

// Bukti transfer penyewa
function openProof(id) {
  const x = getBookings().find((b) => b.id === id);
  if (!x) return;
  $("#detailBody").innerHTML = `
    <h3>Bukti Transfer</h3>
    ${x.proof ? `<img class="proof-img" src="${esc(x.proof)}" alt="Bukti transfer">` : ""}
    <table class="kv"><tbody>
      <tr><th>ID</th><td>${esc(trxOf(x))}</td></tr>
      <tr><th>Penyewa</th><td>${esc(x.name)}</td></tr>
      <tr><th>Kontrakan</th><td>${esc(x.propertyName)}</td></tr>
      <tr><th>Periode</th><td>${esc(fmtDate(x.startDate))} s.d. ${esc(fmtDate(x.endDate))} (${esc(x.duration)})</td></tr>
      <tr><th>Metode</th><td>${esc(x.method)}</td></tr>
      <tr><th>Nama pengirim</th><td>${esc(x.sender || "-")}</td></tr>
      <tr><th>Jumlah</th><td>${money(x.total)}</td></tr>
      <tr><th>Waktu kirim</th><td>${esc(x.paidAt || "-")}</td></tr>
      <tr><th>Status</th><td>${payBadge(x.status)}</td></tr>
    </tbody></table>`;
  $("#detailModal").classList.remove("hidden");
}

function openPromo(id) {
  const P = getProps();
  if (!P.length) return toast("Tambahkan kontrakan terlebih dahulu.");
  $("#promoProp").innerHTML = P.map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join("");
  const p = P.find((x) => x.id === id);
  if (p) $("#promoProp").value = p.id;
  $("#promoForm").elements.discount.value = p?.discount || "";
  $("#promoModal").classList.remove("hidden");
}

$("#propForm")?.elements.photo.addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  if (!file.type.startsWith("image/")) { e.target.value = ""; return toast("File harus berupa gambar."); }
  try { pendingImg = await readImage(file); showPrev(pendingImg); } catch { toast("Gambar tidak dapat dibaca."); }
});

$("#propForm")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(e.currentTarget)), id = Number(e.currentTarget.dataset.id), P = getProps();
  const item = { name: d.name.trim(), area: d.area.trim(), price: Number(d.price), rooms: Number(d.rooms), baths: Number(d.baths),
    status: d.status, size: `${Number(d.size)} m²`, desc: d.desc.trim(), image: pendingImg || DEFAULTS[0].image };
  const ex = P.find((x) => x.id === id);
  if (ex) Object.assign(ex, item); else P.push({ id: Math.max(0, ...P.map((x) => x.id)) + 1, discount: 0, ...item });
  if (!saveProps(P)) return toast("Penyimpanan penuh. Gunakan foto yang lebih kecil.");
  $("#propModal").classList.add("hidden");
  PG.prop = 1; // data terbaru tampil di halaman pertama
  done(ex ? "Kontrakan diperbarui." : "Kontrakan ditambahkan.");
});

$("#promoForm")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(e.currentTarget)), P = getProps(), p = P.find((x) => x.id === Number(d.id));
  if (!p) return;
  p.discount = Math.min(90, Math.max(1, Number(d.discount)));
  p.promoAt = Date.now();
  saveProps(P);
  $("#promoModal").classList.add("hidden");
  PG.promo = 1;
  done("Promo disimpan.");
});

document.addEventListener("input", (e) => {
  const k = e.target.dataset?.q;
  if (k) { Q[k] = e.target.value; PG[k] = 1; render(); }
});

document.addEventListener("click", (e) => {
  if (e.target.classList.contains("modal") && e.target.id !== "login") return e.target.classList.add("hidden");
  const t = e.target.closest("[data-act]");
  if (!t) return;
  const { act, id, k, d } = t.dataset, n = Number(id);
  if (act === "menu") $("#sidebar").classList.toggle("open");
  if (act === "close") t.closest(".modal").classList.add("hidden");
  if (act === "pg") { PG[k] += Number(d); render(); }
  if (act === "add-prop") openProp();
  if (act === "edit-prop") openProp(n);
  if (act === "detail-prop") openDetail(n);
  if (act === "proof") openProof(n);
  if (act === "add-promo") openPromo();
  if (act === "edit-promo") openPromo(n);
  if (act === "del-prop") {
    const P = getProps(), p = P.find((x) => x.id === n);
    if (p && confirm(`Hapus kontrakan "${p.name}"?`)) {
      saveProps(P.filter((x) => x !== p));
      set("kontrakinFavorites", get("kontrakinFavorites", []).filter((x) => x !== n));
      done("Kontrakan dihapus.");
    }
  }
  if (act === "del-promo") {
    const P = getProps(), p = P.find((x) => x.id === n);
    if (p && confirm(`Hapus promo untuk "${p.name}"?`)) { p.discount = 0; saveProps(P); done("Promo dihapus."); }
  }
  // Setujui pembayaran -> status kontrakan berubah menjadi Disewa
  if (act === "approve-pay") {
    const all = getBookings(), b = all.find((x) => x.id === n);
    if (!b || b.status !== "Menunggu persetujuan") return;
    const P = getProps(), p = P.find((x) => x.id === b.propertyId);
    if (!p) return toast("Data kontrakan tidak ditemukan.");
    if (p.status === "Disewa") return toast("Kontrakan sudah berstatus Disewa. Batalkan pembayaran ini.");
    if (!confirm(`Setujui pembayaran ${b.name} untuk "${b.propertyName}"? Kontrakan akan berstatus Disewa.`)) return;
    b.status = "Lunas";
    all.forEach((x) => { if (x !== b && x.propertyId === b.propertyId && OPEN.includes(x.status)) x.status = "Dibatalkan"; });
    saveBookings(all);
    p.status = "Disewa"; saveProps(P);
    done("Pembayaran disetujui. Kontrakan kini berstatus Disewa.");
  }
  if (act === "cancel-pay") {
    const all = getBookings(), b = all.find((x) => x.id === n);
    if (!b) return;
    const wasPaid = b.status === "Lunas";
    if (confirm(wasPaid ? "Batalkan pembayaran ini? Kontrakan akan kembali Tersedia." : "Batalkan pembayaran ini?")) {
      b.status = "Dibatalkan"; saveBookings(all);
      if (wasPaid) {
        const P = getProps(), p = P.find((x) => x.id === b.propertyId);
        if (p) { p.status = "Tersedia"; saveProps(P); }
      }
      done("Pembayaran dibatalkan.");
    }
  }
  if (act === "logout") { localStorage.removeItem("kontrakinAdmin"); location.href = LOGIN; }
});

document.addEventListener("keydown", (e) => { if (e.key === "Escape") $$(".modal:not(#login)").forEach((m) => m.classList.add("hidden")); });
window.addEventListener("storage", () => me && render());

// LOGIN ADMIN (tanpa registrasi; hanya akun admin yang sudah ada)
if (VIEW === "login") {
  if (!get("kontrakinAdmins", []).length) set("kontrakinAdmins", [{ name: "Administrator", email: "admin@kontrakin.com", password: "admin123" }]);
  const msg = (text, ok) => {
    let el = $("#authForm .auth-msg");
    if (!el) { el = document.createElement("p"); $("#loginBtn").before(el); }
    el.className = "auth-msg " + (ok ? "ok" : "bad"); el.textContent = text;
  };
  $("#authForm").addEventListener("input", () => $("#authForm .auth-msg")?.remove());
  $("#authForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget)), all = get("kontrakinAdmins", []);
    const u = all.find((a) => a.email.toLowerCase() === d.email.trim().toLowerCase() && a.password === d.password);
    if (!u) return msg("✕ Email atau password salah. Silakan coba lagi.", false);
    msg("✓ Email dan password benar. Login berhasil!", true);
    set("kontrakinAdmin", { name: u.name, email: u.email });
    setTimeout(() => (location.href = DASH), 700);
  });
} else if (me) {
  $("#meName").textContent = me.name;
  $("#meAvatar").textContent = me.name.trim().charAt(0).toUpperCase();
  render();
}
