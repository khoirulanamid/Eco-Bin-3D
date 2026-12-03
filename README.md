# Eco Bin 3D

Model 3D interaktif tempat sampah pemilah otomatis **Eco Bin** (desain Talang V
bawaan, plus 4 pilihan mekanisme lain: Papan Datar, Corong Putar, Lengan
Pendorong, Pintu Ayun Ganda): sampah diletakkan di mekanisme pemilah, sensor
kelembapan membaca basah/kering, servo menggerakkan mekanisme, sampah basah
jatuh ke kotak organik, sampah kering ke kotak anorganik. Model bisa
diputar/di-zoom, dibongkar susunannya, dan menjalankan simulasi basah/kering.
Dibuat untuk tugas Eco Technopreneurship.

Lihat langsung (GitHub Pages): https://khoirulanamid.github.io/Eco-Bin-3d/

## Struktur repo (monorepo)

```
eco-bin-3d/
├── apps/
│   └── viewer/            # aplikasi web model 3D (yang tampil di GitHub Pages)
│       ├── index.html     # halaman utama, memuat css/js/vendor
│       ├── css/
│       │   └── styles.css
│       ├── js/
│       │   └── main.js    # logika Three.js: model, simulasi, kontrol
│       └── vendor/
│           └── three.min.js   # pustaka Three.js r186 (jangan diedit)
├── firmware/
│   └── eco-bin-asli.ino   # sketch Arduino Eco Bin (Talang V, sensor v1.2/v2.0)
├── docs/
│   └── images/            # gambar konsep: segitiga, 5 bentuk pemilah, posisi sensor
└── README.md
```

Aturan: satu hal, satu tempat. Tampilan di `apps/viewer`, kode Arduino di
`firmware`, gambar dan catatan di `docs`. Kalau mau nambah sesuatu (misalnya
aplikasi baru, panduan rakit, atau versi firmware lain), buat folder baru di
tempat yang sesuai, jangan menumpuk semuanya di satu file.

## Menjalankan lokal

Buka `apps/viewer/index.html` di browser, atau dari root repo:

```bash
python3 -m http.server 8000
```

lalu buka http://localhost:8000/apps/viewer/

## Deploy ke GitHub Pages

Branch `gh-pages` berisi salinan `apps/viewer/` di root (index.html, css/,
js/, vendor/). GitHub Pages diatur ke branch `gh-pages`. Setiap kali
`apps/viewer/` berubah, salin lagi isinya ke `gh-pages` dan push.

## Komponen (ringkas)

- Arduino Uno, servo MG90S (pin 6: datar 90, organik 45, anorganik 135)
- Sensor kelembapan kapasitif v1.2/v2.0 (VCC 5V, GND, AOUT ke A0)
- 2x HC-SR04 sensor kapasitas (organik 9/10, anorganik 11/12, penuh <= 5 cm)
- LCD 16x2 I2C (alamat 0x3F), baterai 18650 2 sel (7,4 V)
- Kalibrasi ambang basah/kering wajib lewat Serial Monitor sebelum demo.
