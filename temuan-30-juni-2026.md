# 🔍 Laporan Investigasi Bug — Task Tracker Frontend (30 Juni 2026)

**Tanggal Investigasi**: 30 Juni 2026  
**Cakupan**: Frontend React (`AdminDashboard.jsx` dkk)  
**Tipe Audit**: End-to-End Stress Check & UI/UX Validation

Berikut adalah daftar temuan *bug* dan fungsionalitas yang masih terlewat/belum sempurna di dalam sistem, sesuai dengan instruksi untuk **tidak langsung diperbaiki** agar Anda dapat mencoba memperbaikinya sendiri secara bertahap.

---

<br>

## 001. Bug Reset Paginasi pada Fitur Pencarian (Users & Roles)

> **Akar Masalah:** Ketika pengguna mengetik di kotak pencarian (*search bar*) pada modul **Clients**, sistem secara otomatis me-reset halaman (*page*) kembali ke halaman 1. **TETAPI**, fitur pencarian pada modul **Users** dan **Roles** tidak melakukan reset halaman.

**Lokasi Kode:** `AdminDashboard.jsx` — Fungsi `onChange` pada input pencarian Users dan Roles (Baris ~1079 dan ~1186).

### 🖥️ Simulasi Skenario Bug
1. Buka tab **Users**.
2. Asumsikan ada banyak pengguna, lalu Anda berpindah ke **Halaman 3** (*Page 3*).
3. Anda mencari nama pengguna spesifik, misalnya "Sarah", di kotak pencarian.
4. **Hasilnya:** Tabel akan tampil **KOSONG** (Blank). 

**Mengapa ini terjadi?**
Hasil pencarian "Sarah" mungkin hanya ada 1 data (sehingga hanya membutuhkan 1 halaman). Namun, posisi *state* aplikasi Anda masih berada di **Halaman 3**. Karena Halaman 3 untuk hasil pencarian "Sarah" tidak ada, tabel tidak merender apapun (kosong). 

**Solusi Perbaikan:**
Tambahkan `setUsersPage(1)` saat `setUserSearch` dipanggil, dan `setRolesPage(1)` saat `setRoleSearch` dipanggil.

---

<br>

## 002. Filter "Recent Activities" Tidak Memiliki Fungsionalitas (Dummy UI)

> **Akar Masalah:** Di sudut kanan atas kontainer **Recent Activities**, terdapat ikon jam/History. Secara desain, ini seharusnya membuka *dropdown* filter atau modal, namun saat ini tidak memiliki event `onClick` dan tidak terhubung dengan *state* apapun.

**Lokasi Kode:** `AdminDashboard.jsx` — Ikon `<History size={20} />` di atas tabel Recent Activities (Baris ~589).

### 🖥️ Simulasi Skenario Bug
Berbeda dengan kartu **Overall Tasks** yang memiliki ikon filter yang bisa diklik dan memunculkan *dropdown* (Time Filter), ikon History pada Recent Activities hanyalah pajangan statis.

**Solusi Perbaikan:**
Buat *state* baru (misal `showActivityFilter`) dan hubungkan ikon tersebut untuk merender modal mini persis seperti fitur filter di "Overall Tasks".

---

<br>

## 003. "Core Team Stats" Bersifat Statis (Hardcoded Array)

> **Akar Masalah:** Kartu "Core Team Stats" saat ini hanya menampilkan peran-peran (Roles) tertentu yang di-*hardcode* di dalam sebuah *array*. Jika Anda menambah peran baru di masa depan, peran tersebut tidak akan otomatis masuk ke statistik ini.

**Lokasi Kode:** `AdminDashboard.jsx` — *State* `visibleTeamRoles` (Baris ~55).
```javascript
const [visibleTeamRoles, setVisibleTeamRoles] = useState(['Developer', 'QA', 'Project Manager']);
```

### 🖥️ Skenario Skalabilitas yang Gagal
Jika Anda menambahkan Role baru bernama "UI/UX Designer" melalui fitur *Add Role*, data pengguna tersebut tidak akan pernah muncul di ringkasan statistik *Core Team*, kecuali Anda membongkar kode dan menambahkan string `'UI/UX Designer'` ke dalam *array* tersebut secara manual.

**Solusi Perbaikan:**
Ambil data `rolesList` dari database, kemudian filter untuk 3-4 *role* teratas dengan jumlah *user* terbanyak, alih-alih melakukan *hardcode* nama *role*-nya.

---

<br>

## 004. Grafik "Overall Tasks" (Task Breakdown) Terpisah dari Data Asli

> **Akar Masalah:** Kemarin kita sudah berhasil menyinkronkan data *Users* dan *Roles*. Namun, data pada kartu **Overall Tasks** (persentase selesai, jumlah pending, high/medium/low priority) masih menggunakan objek `taskData` palsu yang terisolasi dari data asli sistem.

**Lokasi Kode:** `AdminDashboard.jsx` — Objek konstanta `taskData` (Baris ~80).

**Dampak:**
Jika Anda suatu saat mengklik tiket dan mengubah status tiket dari *Pending* menjadi *Completed*, angka di grafik *dashboard* utama tidak akan berubah, karena persentase dan datanya tidak dihitung dari *array* tiket yang sebenarnya.

---

<br>

## 005. Checkbox "Select All" Tidak Ter-Reset Saat Pencarian Berubah

> **Akar Masalah:** Fitur *Select All* di tabel (Clients/Users/Roles) terhubung dengan data *filtered* saat ini. Jika Anda menekan *Select All*, lalu mengetik sesuatu di kotak pencarian, hasil pencarian akan berubah namun *checkbox header* mungkin mengalami inkonsistensi status *checked*.

**Skenario:** 
1. Centang beberapa *Client*.
2. Lakukan pencarian nama *Client* lain.
3. Kumpulan `selectedClients` masih menyimpan nama *client* yang sudah disembunyikan oleh pencarian. Jika Anda menekan tombol hapus masal (jika nanti ada), *client* yang tidak terlihat di layar bisa ikut terhapus.

**Solusi Perbaikan:**
Tambahkan logika `setSelectedClients([])` (dan kawan-kawannya) ke dalam `useEffect` yang merespon perubahan *state* pencarian (`clientSearch`, `userSearch`, dll).

---

### Kesimpulan Audit
Secara UI/UX, aplikasi sudah berjalan sangat mulus dan interaktif. Kerangka *layout* sangat solid. Sisa perbaikan lebih berfokus pada penyambungan (*wiring*) antar *state* pencarian, paginasi, dan menyingkirkan *mock data* (data palsu) untuk diganti dengan data database asli.

Silakan jadikan *file* ini sebagai panduan Anda (To-Do List) jika ingin mulai menyambungkan logika-logika yang terlewat!
