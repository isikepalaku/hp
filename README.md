# Mobile Data Processor

Aplikasi web sederhana untuk memproses data pelanggan dengan format CP (Customer Profile) dan menambahkan timestamp Jakarta.

## 🚀 Fitur

- ✅ Support 3 format data (CP, Hijrah, Lodaya)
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