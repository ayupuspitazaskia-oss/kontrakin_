const DEFAULTS = [
  {
    id: 1,
    name: "Rumah Asri Lowokwaru",
    area: "Lowokwaru, Malang",
    price: 1500000,
    discount: 10,
    rooms: 2,
    baths: 1,
    size: "60 m²",
    desc: "Kontrakan sederhana dengan suasana lingkungan yang nyaman dan akses ke fasilitas umum.",
    image:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 2,
    name: "Kontrakan Minimalis Sukun",
    area: "Sukun, Malang",
    price: 1200000,
    discount: 0,
    rooms: 2,
    baths: 1,
    size: "45 m²",
    desc: "Hunian minimalis untuk kamu yang mencari tempat tinggal praktis.",
    image:
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 3,
    name: "Rumah Keluarga Dinoyo",
    area: "Dinoyo, Malang",
    price: 2000000,
    discount: 15,
    rooms: 3,
    baths: 1,
    size: "72 m²",
    desc: "Rumah dengan ruang lebih luas dan lingkungan yang cukup tenang.",
    image:
      "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 4,
    name: "Kontrakan Dekat Kampus",
    area: "Kedungkandang, Malang",
    price: 1000000,
    discount: 5,
    rooms: 1,
    baths: 1,
    size: "36 m²",
    desc: "Pilihan kontrakan sederhana dengan biaya sewa yang terjangkau.",
    image:
      "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 5,
    name: "Rumah Sejuk Batu",
    area: "Batu, Jawa Timur",
    price: 2500000,
    discount: 20,
    rooms: 3,
    baths: 2,
    size: "80 m²",
    desc: "Rumah dengan suasana sejuk dan halaman kecil.",
    image:
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 6,
    name: "Hunian Nyaman Sidoarjo",
    area: "Waru, Sidoarjo",
    price: 1800000,
    discount: 10,
    rooms: 2,
    baths: 1,
    size: "60 m²",
    desc: "Hunian praktis dengan akses menuju area aktivitas sehari-hari.",
    image:
      "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 7,
    name: "Rumah Sederhana Surabaya",
    area: "Rungkut, Surabaya",
    price: 2200000,
    discount: 0,
    rooms: 2,
    baths: 1,
    size: "65 m²",
    desc: "Rumah sederhana untuk kebutuhan tempat tinggal di Surabaya.",
    image:
      "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 8,
    name: "Kontrakan Ceria Pasuruan",
    area: "Pandaan, Pasuruan",
    price: 1300000,
    discount: 12,
    rooms: 2,
    baths: 1,
    size: "50 m²",
    desc: "Tempat tinggal dengan tata ruang fungsional.",
    image:
      "https://images.unsplash.com/photo-1600607687644-c7171b42498f?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 9,
    name: "Rumah Kecil Blitar",
    area: "Sananwetan, Blitar",
    price: 900000,
    discount: 0,
    rooms: 1,
    baths: 1,
    size: "32 m²",
    desc: "Kontrakan mungil dengan harga sewa ekonomis.",
    image:
      "https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 10,
    name: "Hunian Keluarga Kediri",
    area: "Mojoroto, Kediri",
    price: 1700000,
    discount: 8,
    rooms: 2,
    baths: 1,
    size: "58 m²",
    desc: "Rumah dengan ruang yang cukup untuk kebutuhan keluarga kecil.",
    image:
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 11,
    name: "Kontrakan Strategis Gubeng",
    area: "Gubeng, Surabaya",
    price: 2100000,
    discount: 7,
    rooms: 2,
    baths: 1,
    size: "55 m²",
    desc: "Kontrakan di lokasi strategis dengan akses mudah ke pusat kota dan fasilitas umum.",
    image:
      "https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 12,
    name: "Rumah Tenang Lawang",
    area: "Lawang, Malang",
    price: 1400000,
    discount: 0,
    rooms: 2,
    baths: 1,
    size: "54 m²",
    desc: "Rumah dengan suasana tenang dan lingkungan yang asri, cocok untuk keluarga kecil.",
    image:
      "https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=900&q=80",
  },
];

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const get = (k, f = null) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? f; } catch { return f; } };
const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
const esc = (v = "") => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const money = (n) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);
const discounted = (p) => Math.round(p.price * (1 - (p.discount || 0) / 100));
const pad = (n) => String(n).padStart(2, "0");
const fmtDate = (d) => { const x = new Date(d + "T00:00:00"); return isNaN(x) ? d || "-" : x.toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" }); };
// Data kontrakan bersama (penyewa & admin) lewat localStorage. Status: "Tersedia" / "Disewa"
const getProps = () => (get("kontrakinProperties") || DEFAULTS.map((p) => ({ ...p }))).map((p) => ({ ...p, status: p.status === "Disewa" ? "Disewa" : "Tersedia" }));
const saveProps = (a) => set("kontrakinProperties", a);

// Migrasi sekali jalan: tambahkan 2 kontrakan baru (id 11 & 12) ke data lama yang sudah tersimpan di browser
(() => {
  const s = get("kontrakinProperties");
  if (s && get("kontrakinSeed") !== 2) {
    DEFAULTS.filter((d) => d.id > 10).forEach((d) => {
      if (s.some((x) => x.name === d.name)) return;
      const id = s.some((x) => x.id === d.id) ? Math.max(0, ...s.map((x) => x.id)) + 1 : d.id;
      s.push({ ...d, id });
    });
    set("kontrakinProperties", s);
  }
  set("kontrakinSeed", 2);
})();

// Status pemesanan: "Menunggu pembayaran" -> "Menunggu persetujuan" -> "Lunas" (disetujui admin) / "Dibatalkan"
const trxOf = (b) => b.trxId || "TRX-" + String(b.id).slice(-8);
const getBookings = () => get("kontrakinBookings", []);
const saveBookings = (a) => set("kontrakinBookings", a);
