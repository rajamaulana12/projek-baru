# Portofolio — Raka Pratama

Website portfolio statis dengan HTML, CSS, dan JavaScript murni (tanpa framework atau build step).

## Struktur

```
index.html    Markup & konten
style.css     Semua styling, tema, animasi, dan responsif
script.js     Interaksi (tema, menu, filter, validasi form, dll.)
robots.txt    Aturan crawler
```

## Fitur

- Desain responsif dengan tata letak desktop, tablet, dan mobile.
- Mode gelap/terang, mengikuti preferensi sistem dan tersimpan di `localStorage`.
- Menu mobile dengan dukungan keyboard (Escape untuk menutup).
- Animasi reveal saat elemen masuk viewport (menghormati `prefers-reduced-motion`).
- Efek mengetik peran di hero, counter statistik, dan marquee teknologi.
- Filter proyek (Semua / Web / Aplikasi / UI-UX).
- Form kontak dengan validasi klien dan status pengiriman.
- Navigasi scrollspy, tombol kembali ke atas, dan skip link untuk aksesibilitas.

## Menjalankan

Buka `index.html` langsung di browser, atau jalankan server lokal:

```bash
npx serve .
# atau
python -m http.server 8000
```

## Kustomisasi cepat

- **Identitas:** ganti nama, email, dan tautan sosial di `index.html`.
- **Proyek:** ubah `href="#"` pada setiap `.project-link` menjadi URL studi kasus.
- **Warna & font:** ubah variabel CSS di bagian `:root` / `[data-theme]` pada `style.css`.
- **Form kontak:** `script.js` saat ini hanya menyimulasikan pengiriman. Hubungkan ke
  Formspree, Netlify Forms, atau API sendiri di bagian `form.addEventListener("submit", ...)`.
- **Foto profil:** ganti blok `.profile-art` dengan `<img>` jika ingin memakai foto asli.
