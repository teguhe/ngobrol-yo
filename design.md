# Design Specification (design.md)
## Design System: Option E - Neobrutalism / Bold Graphic

---

### 1. Filosofi Desain
Neobrutalism berfokus pada fungsionalitas murni dengan karakter visual tegas:
- **Garis Batas (Borders):** Garis hitam pekat tebal (`border-2` atau `border-4 border-black`).
- **Drop Shadow:** Shadow keras 100% solid tanpa blur (`shadow-[4px_4px_0px_#000]` atau `shadow-[6px_6px_0px_#000]`).
- **Warna Kontras:** Kombinasi warna flat primer dan aksen retro pop-art (Amber/Yellow, Pastel Coral, Mint Green, Electric Indigo).
- **Tipografi:** Sans-serif tegas berbobot tebal (`font-black`, `font-bold`) untuk heading, dan font sans-serif modern yang nyaman dibaca untuk transkrip percakapan.

---

### 2. Palet Warna (Tailwind Tokens)
| Token | Hex Code | Penggunaan |
| :--- | :--- | :--- |
| `neo-yellow` | `#FACC15` | Hero accent, tombol primer CTA, badge highlight dialek US |
| `neo-coral` | `#FF6B6B` | Tombol destruktif (End Session, Sign Out), alert penting |
| `neo-mint` | `#4EFA8B` | Status badge online, badge dialek UK, feedback grammar positif |
| `neo-blue` | `#38BDF8` | Bubble chat AI Persona, link aktif |
| `neo-purple` | `#A78BFA` | Card Persona pilihan, card stats dashboard |
| `neo-bg` | `#F4F0EA` | Background canvas utama aplikasi |
| `neo-card` | `#FFFFFF` | Kontainer kartu konten putih kontras |
| `neo-black` | `#000000` | Border primer, text utama, solid shadow |

---

### 3. Komponen Wajib & Spesifikasi Interaksi
1. **Collapsible Navbar:**
   - Border bawah tebal: `border-b-4 border-black bg-white px-6 py-4`.
   - Brand Logo: Font display tebal dengan background badge kuning `bg-[#FACC15] px-3 py-1 border-2 border-black font-black uppercase tracking-wider`.
   - **Profil Dropdown (Kanan Atas):**
     - Avatar bulat dengan border hitam tebal 2px.
     - Dropdown menu dengan style neobrutalism (`border-4 border-black bg-white shadow-[6px_6px_0px_#000]`).
     - Menampilkan Nama, Email, badge role (`SUPER ADMIN` jika `teguhe@gmail.com`), serta tombol **Sign Out** bergaya bold coral button.
2. **Dashboard & Jumbotron Hero:**
   - Kotak hero jumbotron besar: `border-4 border-black bg-[#FACC15] p-8 shadow-[8px_8px_0px_#000]`.
   - Heading: `Selamat Datang, [User Name] 👋` (Font size 3xl/4xl, `font-black`).
   - Deskripsi singkat fungsi platform dan status ringkasan latihan harian.
3. **Selector Dialek (US vs UK):**
   - Toggle ganda berbentuk tab kotak tebal.
   - Pilihan terpilih: `bg-[#4EFA8B] translate-x-[-2px] translate-y-[-2px] shadow-[4px_4px_0px_#000]`.
   - Pilihan tidak aktif: `bg-white opacity-70 border-2 border-black`.
4. **Card Partner Bicara (Persona AI):**
   - Grid cards: `border-4 border-black bg-white p-5 shadow-[5px_5px_0px_#000] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[7px_7px_0px_#000] transition-all cursor-pointer`.
   - Menampilkan avatar emoji besar, nama karakter, deskripsi aksen/gaya bicara, dan radio button seleksi.
5. **Chat Interface:**
   - User Bubble: Rata kanan, `bg-[#FFFFFF] border-2 border-black shadow-[3px_3px_0px_#000] p-4 max-w-lg`.
   - AI Bubble: Rata kiri, `bg-[#38BDF8] border-2 border-black shadow-[3px_3px_0px_#000] p-4 max-w-lg`.
   - Tombol Voice/Mic: Tombol bulat besar bergelombang Neobrutalism saat merekam (pulsing border).
6. **Modal About App (Kredit Pengembang):**
   - Pop-up modal sentral: `border-4 border-black bg-white p-8 shadow-[10px_10px_0px_#000] max-w-md w-full`.
   - Konten wajib:
     - 👤 **Nama Developer:** Teguh Prasetyo
     - ✉️ **Email:** teguhe@gmail.com
     - ✈️ **Telegram:** @teguhe
7. **Standar Cetak (@media print):**
   - Support cetak transkrip riwayat percakapan untuk ukuran kertas **F4/Folio** dan **A4**.
   - Hapus shadow dan warna background tebal saat mode print (`print:shadow-none print:border-slate-400`).
