/* ===== Menu navigasi mobile (drawer) =====
   Muncul lewat tombol hamburger #mm di header (hanya < lg). Berisi menu utama, genre, dan pilihan bahasa. */
(() => {
  const btn = document.getElementById("mm"); if (!btn) return;
  const logo = document.querySelector('header a[href="#/"]');
  const item = (h, t, i, tab) => `<a href="${h}" data-tab="${tab}" class="flex items-center gap-3 h-12 px-3 rounded-xl text-base text-zinc-200 hover:bg-line aria-[current=page]:bg-brand/15 aria-[current=page]:text-brand aria-[current=page]:font-semibold">${ic(i, "w-5 h-5")}${t}</a>`;
  const d = document.createElement("div");
  d.id = "mdr"; d.className = "lg:hidden fixed inset-0 z-50 hidden";
  d.innerHTML = `<div data-bd class="absolute inset-0 bg-black/60 opacity-0 transition-opacity duration-200"></div>
<aside role="dialog" aria-modal="true" aria-label="Menu" class="absolute inset-y-0 left-0 w-[min(85vw,320px)] bg-panel border-r border-line flex flex-col overflow-y-auto -translate-x-full transition-transform duration-200" style="padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)">
 <div class="flex items-center justify-between h-16 px-4 border-b border-line shrink-0"><a href="#/" class="text-2xl font-semibold tracking-tight">${logo ? logo.innerHTML : ""}</a>
  <button type="button" data-x class="cb" aria-label="Tutup menu"><svg viewBox="0 0 24 24" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button></div>
 <nav class="p-3 grid gap-1" aria-label="Navigasi">${item("#/", "Anime", "tv", "anime")}${item("#/komik", "Komik", "book", "komik")}${item("#/jadwal", "Jadwal tayang", "cal", "jadwal")}${item("#/jelajah", "Jelajahi", "compass", "jelajah")}${item("#/daftar", "Daftar saya", "bookmark", "daftar")}</nav>
 <div class="px-4 pt-3"><h3 class="text-xs font-semibold uppercase tracking-wider text-zinc-500">Genre</h3>
  <div class="mt-3 flex flex-wrap gap-2">${GENRES.map(g => `<a href="#/genre/${encodeURIComponent(g)}" class="px-3 h-9 inline-flex items-center rounded-full bg-white/5 ring-1 ring-white/10 text-sm text-zinc-300 hover:text-brand">${g}</a>`).join("")}</div></div>
 <div class="px-4 py-6 mt-auto"><h3 class="text-xs font-semibold uppercase tracking-wider text-zinc-500">Bahasa</h3>
  <div role="group" aria-label="Bahasa antarmuka" class="mt-3 inline-flex rounded-xl bg-ink border border-line p-1 text-sm"><button type="button" data-lang="id" class="h-9 px-4 rounded-lg">Indonesia</button><button type="button" data-lang="en" class="h-9 px-4 rounded-lg">English</button></div></div>
</aside>`;
  document.body.appendChild(d);
  const p = d.querySelector("aside"), bd = d.querySelector("[data-bd]"); let t;
  const open = () => { clearTimeout(t); d.classList.remove("hidden"); document.body.style.overflow = "hidden"; btn.setAttribute("aria-expanded", "true"); requestAnimationFrame(() => { p.classList.remove("-translate-x-full"); bd.classList.remove("opacity-0") }); p.querySelector("a").focus({ preventScroll: true }) };
  const close = () => { p.classList.add("-translate-x-full"); bd.classList.add("opacity-0"); document.body.style.overflow = ""; btn.setAttribute("aria-expanded", "false"); t = setTimeout(() => d.classList.add("hidden"), 220) };
  btn.addEventListener("click", open);
  d.addEventListener("click", e => { if (e.target.closest("[data-x]") || e.target === bd || e.target.closest("a")) close() });
  addEventListener("keydown", e => { if (e.key === "Escape" && !d.classList.contains("hidden")) close() });
  addEventListener("hashchange", () => { if (!d.classList.contains("hidden")) close() });
  matchMedia("(min-width:1024px)").addEventListener("change", e => { if (e.matches && !d.classList.contains("hidden")) close() });
  /* sinkronkan penanda halaman aktif untuk render pertama */
  const now = document.querySelector(".bn[aria-current]"); if (now) { const l = d.querySelector(`[data-tab="${now.dataset.tab}"]`); if (l) l.setAttribute("aria-current", "page") }
})();