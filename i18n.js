/* ===== i18n UI: Indonesia <-> English =====
   Teks sumber tetap bahasa Indonesia. Saat EN aktif, teks yang tampil
   diterjemahkan lewat kamus + pola (regex). Judul/sinopsis dari AniList tidak disentuh. */
(() => {
  const EN = {
    "Buka menu": "Open menu", "Tutup menu": "Close menu", "Navigasi": "Navigation",
    "Kumanime – Anime & Komik": "Kumanime – Anime & Comics",
    /* navigasi & header */
    "Komik": "Comics", "Jadwal": "Schedule", "Jelajahi": "Explore", "Daftar saya": "My list", "Daftar": "List",
    "Menu utama": "Main menu", "Navigasi bawah": "Bottom navigation", "Cari": "Search", "Cari anime…": "Search anime…",
    "Cari komik…": "Search comics…", "Anime acak": "Random anime", "Bahasa": "Language", "Bahasa / Language": "Bahasa / Language",
    /* footer */
    "Nonton anime dan baca komik dalam satu tempat, lengkap dengan daftar simpanan, riwayat tontonan, dan komentar di setiap episode.": "Watch anime and read comics in one place, with a saved list, watch history, and comments on every episode.",
    "Bahasa antarmuka": "Interface language",
    "Hanya mengubah tampilan antarmuka. Judul dan sinopsis tetap dari sumber.": "Changes the interface only. Titles and synopses stay as provided by the source.",
    "Jelajah": "Browse", "Jadwal tayang": "Airing schedule", "Tentang": "About",
    "Kumanime tidak berafiliasi dengan penyedia mana pun. Video dan halaman komik hanya dari sumber berlisensi yang kamu isi sendiri.": "Kumanime is not affiliated with any provider. Videos and comic pages come only from licensed sources you add yourself.",
    "Data dari": "Data from", "© 2026 Kumanime · Proyek belajar": "© 2026 Kumanime · Learning project", "Ke atas": "Back to top",
    /* beranda */
    "Lanjutkan nonton": "Continue watching", "Lanjutkan baca": "Continue reading", "Rekomendasi acak": "Random picks",
    "Pilihan berbeda untuk tiap genre, berganti dalam": "A different selection for each genre, refreshing in",
    "Genre rekomendasi": "Recommendation genres", "Sedang tren": "Trending", "Sedang tayang": "Airing now",
    "Populer sepanjang masa": "All-time popular", "Skor tertinggi": "Top rated", "Komik tren": "Trending comics",
    "Lihat semua": "See all", "Geser kiri": "Scroll left", "Geser kanan": "Scroll right", "Pilihan": "Featured",
    "Mulai nonton E1": "Start watching E1", "Mulai baca bab 1": "Start reading chapter 1", "Lihat detail": "View details",
    /* detail */
    "Selengkapnya": "Read more", "Lebih sedikit": "Show less", "Simpan": "Save", "Tersimpan": "Saved",
    "Simpan ke daftar saya": "Save to my list", "Informasi": "Information", "Tahun": "Year", "Skor": "Score",
    "Daftar episode": "Episode list", "Daftar bab": "Chapter list", "Cari nomor episode": "Search episode number",
    "Cari episode": "Search episode", "Cari nomor bab": "Search chapter number", "Cari bab": "Search chapter",
    "Terlama dulu": "Oldest first", "Terbaru dulu": "Newest first", "Episode tidak ditemukan.": "Episode not found.",
    "Bab tidak ditemukan.": "Chapter not found.", "Daftar episode belum tersedia.": "Episode list not available yet.",
    "Diputar": "Playing", "Ditonton": "Watched", "Dibaca": "Read", "Terakhir": "Last read", "Tidak ditemukan.": "Not found.",
    "Tamat": "Finished", "Segera tayang": "Coming soon", "Dibatalkan": "Cancelled", "Sinopsis belum tersedia.": "Synopsis not available.",
    "Jumlah bab belum diketahui, jadi ditampilkan 10 bab contoh.": "Chapter count unknown, so 10 sample chapters are shown.",
    "Halaman bab saat ini berupa contoh. Isi": "Chapter pages are currently samples. Fill",
    "Halaman contoh. Isi": "Sample pages. Fill",
    /* player */
    "Video tidak bisa diputar": "Video can't be played", "Coba lagi": "Try again", "Putar": "Play",
    "Lewati 85 detik": "Skip 85 seconds", "Kualitas": "Quality", "Kecepatan": "Speed", "Posisi video": "Video position",
    "Putar atau jeda": "Play or pause", "Mundur 10 detik": "Back 10 seconds", "Maju 10 detik": "Forward 10 seconds",
    "Bisukan": "Mute", "Pengaturan": "Settings", "Layar penuh": "Fullscreen", "Episode berikutnya dalam": "Next episode in",
    "detik": "seconds", "Putar sekarang": "Play now", "Batal": "Cancel", "Pilih server": "Choose server",
    "Sebelumnya": "Previous", "Berikutnya": "Next", "Semua episode": "All episodes",
    "Pintasan: Spasi/K putar-jeda · J/L atau panah kiri-kanan 10 detik · panah atas-bawah volume · F layar penuh · M bisukan": "Shortcuts: Space/K play-pause · J/L or left-right arrows 10 s · up-down arrows volume · F fullscreen · M mute",
    "Belum ada tautan unduhan untuk episode ini.": "No download links for this episode yet.",
    /* komentar */
    "Komentar": "Comments", "Urutkan komentar": "Sort comments", "Terbaru": "Newest", "Terlama": "Oldest", "Terpopuler": "Most popular",
    "Nama tampilan": "Display name", "Nama": "Name", "Mengandung spoiler": "Contains spoilers", "Kirim": "Send",
    "Spoiler. Klik untuk menampilkan.": "Spoiler. Click to reveal.", "Balas": "Reply", "Hapus": "Delete", "Kamu": "You",
    "baru saja": "just now", "Tulis balasan": "Write a reply", "Balasan": "Reply",
    "Belum ada komentar di episode ini. Mulai diskusi pertama.": "No comments on this episode yet. Start the first discussion.",
    "Komentar disimpan di browser ini.": "Comments are stored in this browser.",
    "Balasan terkirim": "Reply sent", "Komentar terkirim": "Comment sent", "Isi nama di kolom komentar dulu": "Enter your name in the comment box first",
    /* halaman lain */
    "Tidak ada hasil": "No results", "Coba kata kunci lain atau jelajahi dengan filter.": "Try another keyword or browse with filters.",
    "Buka Jelajahi": "Open Explore", "Anime populer di genre ini": "Popular anime in this genre",
    "Saring berdasarkan genre, tahun, format, dan status": "Filter by genre, year, format, and status",
    "Semua genre": "All genres", "Semua tahun": "All years", "Semua format": "All formats", "Semua status": "All statuses",
    "Segera": "Upcoming", "Terbaru ": "Newest", "Film": "Movie", "Spesial": "Special", "Muat lebih banyak": "Load more",
    "Memuat…": "Loading…", "Coba longgarkan filter.": "Try loosening the filters.", "Urutkan": "Sort", "Genre": "Genre",
    "Episode baru yang tayang, dalam zona waktu perangkatmu": "New episodes airing, in your device's time zone",
    "Hari ini": "Today", "sudah tayang": "aired", "akan tayang": "upcoming", "Belum ada jadwal": "No schedule yet",
    "Tidak ada episode tercatat untuk hari ini.": "No episodes recorded for today.",
    "Belum ada yang tersimpan": "Nothing saved yet", "Tekan tombol + pada poster untuk menyimpannya di sini.": "Tap the bookmark on a poster to save it here.",
    "Jelajahi anime": "Explore anime",
    /* komik / reader */
    "Kembali ke detail": "Back to details", "Mode baca": "Reading mode", "Gulir": "Scroll", "Halaman": "Page",
    "Lebar halaman": "Page width", "Sempit": "Narrow", "Lebar": "Wide", "Kembali ke daftar bab": "Back to chapter list",
    "Halaman sebelumnya": "Previous page", "Halaman berikutnya": "Next page",
    "Pintasan: ← pindah halaman (mode Halaman) · [ ] pindah bab": "Shortcuts: ← → change page (Page mode) · [ ] change chapter",
    /* toast */
    "Ditambahkan ke Daftar saya": "Added to My list", "Dihapus dari Daftar saya": "Removed from My list",
    "Mencari anime acak…": "Finding a random anime…", "Gagal memuat": "Failed to load", "Gagal memuat rekomendasi.": "Failed to load recommendations.",
    "Gagal memuat data": "Failed to load data"
  };
  const RX = [
    [/^1 episode$/, "1 episode"], [/^1 bab$/, "1 chapter"],
    [/^(\d+) episode$/, "$1 episodes"], [/^(\d+) bab$/, "$1 chapters"],
    [/^Hasil untuk “(.*)”$/, "Results for “$1”"], [/^(\d+) anime ditemukan$/, "$1 anime found"], [/^(\d+) komik ditemukan$/, "$1 comics found"],
    [/^(\d+) judul tersimpan di perangkat ini$/, "$1 titles saved on this device"],
    [/^(\d+) menit$/, "$1 min"], [/^(\d+) menit lalu$/, "$1 min ago"], [/^(\d+) jam lalu$/, "$1 h ago"], [/^(\d+) hari lalu$/, "$1 d ago"],
    [/^Bab (\d+) dari (\d+)$/, "Chapter $1 of $2"], [/^Bab (\d+)$/, "Chapter $1"],
    [/^Halaman (\d+) dari (\d+)$/, "Page $1 of $2"], [/^Halaman (\d+)$/, "Page $1"],
    [/^Slide (\d+) dari (\d+)$/, "Slide $1 of $2"], [/^Ke slide (\d+)$/, "Go to slide $1"],
    [/^Lanjutkan E(\d+)$/, "Continue E$1"], [/^Lanjutkan bab (\d+)$/, "Continue chapter $1"],
    [/^Unduh episode (\d+)$/, "Download episode $1"],
    [/^Bagikan pendapatmu tentang episode (\d+)$/, "Share your thoughts on episode $1"],
    [/^Episode (\d+) · Skor (.+)$/, "Episode $1 · Score $2"],
    [/^Baca di (.+)$/, "Read on $1"], [/^Sampul (.+)$/, "Cover $1"],
    [/^(.+) gagal, pindah ke (.+)$/, "$1 failed, switching to $2"],
    [/^Semua server gagal dimuat: (.+)\.$/, "All servers failed to load: $1."]
  ];
  const tr = s => {
    const t = s.trim(); if (!t) return s;
    let r = EN[t];
    if (r === undefined) for (const [re, rep] of RX) if (re.test(t)) { r = t.replace(re, rep); break }
    return r === undefined ? s : s.replace(t, () => r);
  };
  const ATTRS = ["placeholder", "aria-label", "title", "alt"], SEL = ATTRS.map(a => `[${a}]`).join(",");
  const TN = new WeakMap(), AT = new WeakMap();
  let lang = "id"; try { lang = localStorage.getItem("hanabi:lang") === "en" ? "en" : "id" } catch { }

  const tx = n => { const r = TN.get(n); if (r && n.nodeValue === r.t) return; const t = tr(n.nodeValue); if (t !== n.nodeValue) { TN.set(n, { o: n.nodeValue, t }); n.nodeValue = t } };
  const ta = (el, a) => {
    const v = el.getAttribute(a); if (v == null) return; const m = AT.get(el) || {}; if (m[a] && m[a].t === v) return;
    const t = tr(v); if (t !== v) { m[a] = { o: v, t }; AT.set(el, m); el.setAttribute(a, t) }
  };
  const texts = root => { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => /^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName) ? 2 : 1 }), a = []; while (w.nextNode()) a.push(w.currentNode); return a };
  const els = root => root.nodeType === 1 ? [root, ...root.querySelectorAll(SEL)] : [];
  const forward = root => { if (root.nodeType === 3) { tx(root); return } texts(root).forEach(tx); els(root).forEach(e => ATTRS.forEach(a => ta(e, a))) };
  const backward = () => {
    texts(document.body).forEach(n => { const r = TN.get(n); if (r && n.nodeValue === r.t) n.nodeValue = r.o });
    els(document.body).forEach(e => { const m = AT.get(e); if (m) for (const a in m) if (e.getAttribute(a) === m[a].t) e.setAttribute(a, m[a].o) });
  };

  const mo = new MutationObserver(recs => {
    if (lang !== "en") return; mo.disconnect();
    for (const r of recs) {
      if (r.type === "childList") r.addedNodes.forEach(forward);
      else if (r.type === "characterData") tx(r.target);
      else if (r.type === "attributes") ta(r.target, r.attributeName);
    }
    watch();
  });
  const watch = () => mo.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });

  const ui = () => {
    document.documentElement.lang = lang;
    document.title = lang === "en" ? "Kumanime – Anime & Comics" : "Kumanime – Anime & Komik";
    document.querySelectorAll("[data-lang]").forEach(b => {
      const on = b.dataset.lang === lang; b.setAttribute("aria-pressed", on);
      b.className = "h-9 px-4 rounded-lg transition-colors " + (on ? "bg-brand text-black font-semibold" : "text-zinc-300 hover:bg-line");
    });
    const t = document.getElementById("lgt"); if (t) t.textContent = lang.toUpperCase();
  };
  function setLang(l) {
    if (l === lang) return; mo.disconnect(); lang = l;
    try { localStorage.setItem("hanabi:lang", l) } catch { }
    if (l === "en") forward(document.body); else backward();
    ui(); watch();
    if (/^#\/jadwal/.test(location.hash)) route(); /* jam & tanggal ikut bahasa */
  }
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-lang]"); if (b) { setLang(b.dataset.lang); return }
    if (e.target.closest("#lg")) setLang(lang === "en" ? "id" : "en");
  });

  ui(); if (lang === "en") forward(document.body); watch();
})();
