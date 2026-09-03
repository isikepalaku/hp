# Mobile Data Processor

Aplikasi web sederhana untuk memproses data pelanggan dengan format CP (Customer Profile) dan menambahkan timestamp Jakarta.

## 🚀 Fitur

- ✅ Support berbagai format data (CP, Hijrah, Lodaya, TEKAB / Tracking Phone, dll.)
- ✅ Auto-generated ID (maksimal 3 digit)
- ✅ Timestamp otomatis dengan timezone Jakarta (WIB)
- ✅ Masking MSISDN untuk privasi
- ✅ Copy to clipboard
- ✅ Responsive design untuk mobile
- ✅ Animasi fade-in untuk UX yang lebih baik
- ✅ Smart parser untuk berbagai format input

## 📱 Cara Penggunaan

1. Buka halaman Data Processor
2. Paste data dengan salah satu format berikut:

**Format Hasil Cek Nomor (✅ / 3.md):**
```
✅ HASIL CEK NOMOR
📱 Nomor : 085726847238
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
* NO: 6285726847238
* OPERATOR: Indosat Ooredoo
* STATUS: Tidak ada Data
* TANGGAL EVENT: Tidak ada Data

📱 *DATA PERANGKAT*
* IMEI: Tidak ada Data
* IMSI: Tidak ada Data
* PERANGKAT: Tidak ada Data

📡 *DATA SELULER*
* MCC: Tidak ada Data
* MNC: Tidak ada Data
* TIPE JARINGAN: Tidak ada Data
* CGI: Tidak ada Data
* LAC: 905005
* CID: 71
* ENODEB ID: Tidak ada Data

📍 *DATA LOKASI*
* KOORDINAT: -5.136, 119.4045
* LOKASI: Tidak ada Data
* ALAMAT OSM: Jalan Ujung Pandang, Bulogading, Ujung Pandang, Makassar, Sulawesi Selatan, 90171, Indonesia
* RADIUS: ~236 m (model 4G LTE, conf 60%)
* AZIMUTH: Tidak ada Data
* CONFIDENCE: 60.0%
* LEBAR SEKTOR: ~92° (beam azimuth)
* MAPS: https://www.google.com/maps/search/?api=1&query=-5.136,119.4045

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📊 Sisa limit hari ini : 37 dari 50
```

**Format Confidential Data (4.md):**
```
=================
CONFIDENTIAL DATA
=================

Diperiksa : 03-09-2026 20:00 WIB
Update : 2026-09-03 20:00:13
Lokasi diperbarui 4 detik lalu

Number : 087788699971
SIM : 510113546383093
IMEI : 355326621448299
Device : SAMSUNG Galaxy A55
Carrier : XL Axiata
Network : 4G
Cell : 650739 | CI : 4
Sector : 1 (Azimuth: 60°)
Direction : North East
Radius : 500 meters
Koordinat : -6.201561111111111, 106.88563055555557
Zone : RAWAMANGUN, Pulo Gadung, Kota Jakarta Timur, Provinsi DKI Jakarta
Alamat : RAWAMANGUN, Pulo Gadung, Kota Jakarta Timur, Provinsi DKI Jakarta
Jalan Flamboyan, RW 11, Rawamangun, Pulo Gadung, Jakarta Timur, Daerah Khusus Ibukota Jakarta, 13220, Indonesia
Maps : https://maps.google.co.id/maps?q=-6.201561111111111,106.88563055555557

——————————————————
FOR LAW ENFORCEMENT ONLY
——————————————————
```

**Format Bullet ・ (5.md):**
```
────────────────────────
・ MSISDN : 6285136416925
・ AGE : 30
・ LAC: 346145
・ CID : 21
・ LAT : -3.781720
・ LONG : 119.995850
・ IMEI : 86771207954609
・ IMSI : 510103690416925
・ ADDRESS : PROP:SULAWESI SELATAN,KAB:SIDENRENG RAPPANG,KEC:PITU RIAWA,KEL:BETAO
・ MAPS : https://maps.google.com/maps?q=-3.781720,119.995850
────────────────────────
```

**Format Baru (Bullet ◉ / formatnew.md):**
```
WARNING!!!DILARANG MENYEBARKAN TEXT INI

─────────────────────
◉ MSISDN : 6283160368754
◉ PERIOD : 0 mins 2026-09-01 15:19
◉ TAC : 
◉ ENB : 
◉ LAC : NULL
◉ LAT : -3.23929
◉ LONG : 105.33874
◉ IMEI : 869757043552327
◉ IMSI : 510116339717897
─────────────────────
◉ ADDRESS : http://maps.google.com/?q=-3.23929,105.33874
SUMATERA SELATAN, KAB. OGAN KOMERING ILIR, TULUNG SELAPAN, UJUNG TANJUNG
─────────────────────
◉ DEVICE MODEL : VIVO 1904
─────────────────────

INTERNAL USE ONLY – hanya digunakan Untuk kepentingan lidik dan sidik.
Dilarang untuk di-share atau dibagikan ke publik.
```

**Format CP:**
```
MSISDN: 6285232200026
Age: 0 min
LAC: 745559
CI: 21
LONG: 112.780701
LAT: -7.280161
IMSI: 510103242200026
IMEI: 35413692558418
Alamat: PROP:JAWA TIMUR,KAB:KOTA SURABAYA,KEC:MULYOREJO,KEL:KEL. MANYAR SABRANGAN
Map: http://maps.google.com/maps?q=-7.280161,112.780701
```

**Format Hijrah:**
```
MSISDN: 6285756347623
AGE: 0 min
CGI: 510-1-31392-25103619(4G)
KOORDINAT: 0.87657,124.70193
IMEI: NULL
ALAMAT: Totokrata, Minahasa Tenggara
MAPS: http://maps.google.com/maps?q=0.87657,124.70193
```

**Format Lodaya:**
```
.:: RESULT FOR 6288704276XXX ::.
2025-08-15 15:20:43

MSISDN : 6288704276XXX
PROVIDER : SMARTFREN

LATITUDE : -5.11272
LONGITUDE : 119.4231

ALAMAT : JALAN BARUKANG RAYA, GUSUNG, UJUNG TANAH
ALAMAT 1 : Jl. Barukang Raya No.124, Gusung, Makassar

MAP : https://maps.google.com/maps?q=-5.11272,119.4231
```

**Format TEKAB / Tracking Phone:**
```
TRACKING PHONE

Tanggal 29 Agu 2026 pukul 15:01:43 WIB
MOBILE NUMBER: 6289685782284
WHATSAPP: ✅ REGISTERED
TERAKHIR AKTIF: 0 SECONDS
MCC 510-MNC 89 = Tri (Indonesia)
LAC: 43056-CID: 103366728
DATA IMSI: 510897186514363
DATA IMEI: -
DATA KOORDINAT: LAT: -6.94307 LON: 107.72656
GOOGLE MAPS: https://www.google.com/maps?q=-6.94307,107.72656
KEDIAMAN: INDONESIA
JENIS HP DAN TYPE HP: -
```
3. Klik tombol "🔄 Proses Data"
4. Hasil akan ditampilkan dengan format:
```
Tanggal: 2025-08-15 Jam: 15:28:49
6281#####0001
Age: 0 min
ID: 51
DEVICE: 35042481275987
Alamat: PROP:DKI JAKARTA,KAB:JAKARTA SELATAN,KEC:SETIABUDI,KEL:KEL. KARET KUNINGAN
Map: http://maps.google.com/maps?q=-6.222491,106.832918
```
5. Klik "📋 Salin" untuk copy hasil ke clipboard

## 🛠️ Teknologi

- **Next.js 15** - React framework
- **Tailwind CSS** - Utility-first CSS framework
- **TypeScript** - Type safety
- **Vercel** - Deployment platform

## 💻 Development

### Prerequisites
- Node.js 18+ 
- npm atau yarn

### Installation

```bash
# Clone repository
git clone https://github.com/isikepalaku/hp.git

# Masuk ke direktori project
cd hp

# Install dependencies
npm install

# Jalankan development server
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser.

## 📦 Build

```bash
# Build untuk production
npm run build

# Jalankan production build
npm start
```

## 🌐 Deployment

Project ini di-deploy menggunakan [Vercel Platform](https://vercel.com).

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/isikepalaku/hp)

## 📝 License

MIT

## 👨‍💻 Author

- GitHub: [@isikepalaku](https://github.com/isikepalaku)