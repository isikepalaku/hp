'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function DataProcessor() {
  const [inputData, setInputData] = useState('');
  const [processedData, setProcessedData] = useState('');
  const [copySuccess, setCopySuccess] = useState(false);

  const normalizeAge = (val: string): string => {
    if (!val) return '0 min';
    const clean = val.trim();

    // Check for seconds: e.g. "0 SECONDS", "45 sec", "120 seconds", "0s"
    const secMatch = clean.match(/^(\d+)\s*(?:sec(?:ond)?s?|s)\b/i);
    if (secMatch) {
      const sec = parseInt(secMatch[1], 10);
      if (sec === 0) return '0 min';
      if (sec < 60) return `${sec} sec`;
      return `${Math.round(sec / 60)} min`;
    }

    // Check for minutes: e.g. "0 mins 2026-09-01 15:19", "0 min", "9 mins", "15 minutes", "5m"
    const minMatch = clean.match(/^(\d+)\s*(?:min(?:ute)?s?|m)\b/i);
    if (minMatch) {
      return `${minMatch[1]} min`;
    }

    // Check for hours
    const hourMatch = clean.match(/^(\d+)\s*(?:hour(?:s)?|jam|h)\b/i);
    if (hourMatch) {
      return `${hourMatch[1]} hour`;
    }

    // Direct 0 check
    if (/^0\b/.test(clean)) {
      return '0 min';
    }

    return clean;
  };

  const normalizeMsisdn = (rawMsisdn: string): string => {
    if (!rawMsisdn || rawMsisdn === '-') return '-';
    // Remove leading/trailing spaces, quotes, + sign
    let cleaned = rawMsisdn.replace(/[\s+"]/g, '');
    if (cleaned.length > 8) {
      return cleaned.substring(0, 4) + '#####' + cleaned.substring(cleaned.length - 4);
    }
    return cleaned;
  };

  const isDividerOrNoise = (line: string): boolean => {
    const trimmed = line.trim();
    if (!trimmed) return true;

    // Check divider patterns (---, ───, ===, ***, ~~~, etc.)
    if (/^[-—─━_=*~–\s]{3,}$/.test(trimmed)) return true;

    // Check warning, disclaimer, header banners, provider headers
    const lower = trimmed.toLowerCase();
    if (
      lower.includes('.:: result') ||
      lower.startsWith('result for') ||
      lower === 'result' ||
      lower === 'tracking phone' ||
      lower.includes('network information') ||
      lower.includes('address information') ||
      lower.includes('device information') ||
      lower.includes('hasil msisdn tracking') ||
      lower.includes('dilarang') ||
      lower.includes('warning') ||
      lower.includes('internal use only') ||
      lower.includes('informasi konfidensial') ||
      lower.includes('tidak untuk disebarkan') ||
      lower.includes('penegakan hukum') ||
      lower.includes('all rights reserved') ||
      lower.includes('nomor ini terhubung') ||
      lower.includes('cek update manual') ||
      lower.startsWith('mcc') ||
      lower.startsWith('⚜️') ||
      lower.startsWith('🕵️')
    ) {
      return true;
    }

    // Date/timestamp banner lines
    if (
      /^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}$/.test(trimmed) ||
      /^tanggal\s+\d+\s+\w+\s+\d{4}\s+pukul\s+\d{2}:\d{2}:\d{2}/i.test(trimmed)
    ) {
      return true;
    }

    return false;
  };

  const processData = () => {
    if (!inputData.trim()) {
      alert('Silakan masukkan data terlebih dahulu');
      return;
    }

    // Get Jakarta time
    const now = new Date();
    const jakartaDate = now.toLocaleDateString('id-ID', {
      timeZone: 'Asia/Jakarta',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).split('/').reverse().join('-');
    
    const jakartaTime = now.toLocaleTimeString('id-ID', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });

    // Generate random ID (max 3 digits)
    const randomId = Math.floor(Math.random() * 1000);

    // Parse input lines
    const rawLines = inputData.split('\n');
    const dataMap: { [key: string]: string } = {};
    let lastKey = '';

    for (let i = 0; i < rawLines.length; i++) {
      const originalLine = rawLines[i].trim();
      if (!originalLine || isDividerOrNoise(originalLine)) {
        continue;
      }

      // Handle specific coordinate line: "DATA KOORDINAT: LAT: -6.94307 LON: 107.72656"
      const dataCoordMatch = originalLine.match(/^DATA KOORDINAT:\s*LAT:\s*([-\d.]+)\s+LON(?:G)?:\s*([-\d.]+)/i);
      if (dataCoordMatch) {
        dataMap['LAT'] = dataCoordMatch[1];
        dataMap['LONG'] = dataCoordMatch[2];
        continue;
      }

      // Strip bullet icons, emojis, prefix dashes, symbols from the beginning of line
      // E.g.: "◉ MSISDN : 6283160368754" -> "MSISDN : 6283160368754"
      // "- Period : 9 mins" -> "Period : 9 mins"
      const strippedLine = originalLine
        .replace(/^[\s•●◉○■◆□▲▼►◄\-\*>\+~#⚜️📡🏠💻🕵️📱🔍📍]+/, '')
        .trim();

      const colonIdx = strippedLine.indexOf(':');

      if (colonIdx !== -1) {
        const key = strippedLine.slice(0, colonIdx).trim().toUpperCase();
        const value = strippedLine.slice(colonIdx + 1).trim();

        // Skip metadata lines that shouldn't override standard fields
        if (key === 'TANGGAL' || key === 'TIMESTAMP' || key === 'WHATSAPP') continue;
        if (key === 'PROVIDER' || key.startsWith('MCC')) continue;
        if (key === 'TAC' || key === 'ENB') continue;

        lastKey = key;

        if (
          key === 'MOBILE NUMBER' ||
          key === 'MSISDN' ||
          key === 'NO HP' ||
          key === 'NOMOR HP' ||
          key === 'PHONE' ||
          key === 'TARGET' ||
          key === 'MDN' ||
          key === 'NO TELEPON' ||
          key === 'NOMOR TELEPON'
        ) {
          dataMap['MSISDN'] = value;
        } else if (
          key === 'TERAKHIR AKTIF' ||
          key === 'PERIOD' ||
          key === 'AGE' ||
          key === 'LAST ACTIVE' ||
          key === 'LAST SEEN' ||
          key === 'DURASI'
        ) {
          dataMap['Age'] = normalizeAge(value);
        } else if (
          key === 'DATA IMEI' ||
          key === 'IMEI' ||
          key === 'DEVICE IMEI' ||
          key === 'NO IMEI' ||
          key === 'NOMOR IMEI'
        ) {
          if (value && value.toUpperCase() !== 'NULL' && value.toUpperCase() !== 'NONE' && value !== '-') {
            dataMap['IMEI'] = value;
          }
        } else if (
          key === 'JENIS HP DAN TYPE HP' ||
          key === 'DEVICE MODEL' ||
          key === 'MODEL' ||
          key === 'BRAND' ||
          key === 'PHONE MODEL' ||
          key === 'DEVICE NAME' ||
          key === 'DEVICE TYPE' ||
          key === 'PERANGKAT' ||
          key === 'TIPE HP'
        ) {
          if (value && value.toUpperCase() !== 'NULL' && value.toUpperCase() !== 'NONE' && value !== '-') {
            dataMap['MODEL'] = value;
          }
        } else if (
          key === 'GOOGLE MAPS' ||
          key === 'MAPS' ||
          key === 'MAP' ||
          key === 'LOKASI' ||
          key === 'LOCATION' ||
          key === 'GOOGLE MAP' ||
          key === 'LINK MAPS' ||
          key === 'LINK MAP' ||
          key === 'URL MAPS'
        ) {
          dataMap['Map'] = value;
        } else if (key.startsWith('MAPPING AREA') || key.startsWith('MAPPING_AREA')) {
          dataMap['MAPPING_AREA'] = value;
        } else if (key === 'KOORDINAT') {
          const coords = value.split(',');
          if (coords.length === 2) {
            dataMap['LAT'] = coords[0].trim();
            dataMap['LONG'] = coords[1].trim();
          }
        } else if (key === 'LATITUDE' || key === 'LAT' || key === 'LATI') {
          dataMap['LAT'] = value;
        } else if (key === 'LONGITUDE' || key === 'LONG' || key === 'LON' || key === 'LNG') {
          dataMap['LONG'] = value;
        } else if (key === 'CELLID' || key === 'CID') {
          dataMap['CI'] = value;
        } else if (key === 'ALAMAT 1') {
          dataMap['ALAMAT 1'] = value;
        } else if (
          key === 'ALAMAT' ||
          key === 'ALAMAT LENGKAP' ||
          key === 'ADDRESS' ||
          key === 'ALAMAT TKP' ||
          key === 'POSISI'
        ) {
          // If the address value is a map URL, treat it as Map URL
          if (/^https?:\/\//i.test(value) || value.includes('maps.google') || value.includes('google.com/maps')) {
            dataMap['Map'] = value;
          } else {
            dataMap['Alamat'] = value;
          }
        } else if (key === 'KEDIAMAN') {
          dataMap['KEDIAMAN'] = value;
        } else if (key === 'PROVINCE' || key === 'PROVINSI' || key === 'PROP') {
          dataMap['Province'] = value;
        } else if (key === 'KAB' || key === 'KABUPATEN' || key === 'KOTA') {
          dataMap['Kab'] = value;
        } else if (key === 'KEC' || key === 'KECAMATAN') {
          dataMap['Kec'] = value;
        } else if (key === 'KEL' || key === 'KELURAHAN' || key === 'DESA') {
          dataMap['Kel'] = value;
        } else {
          dataMap[key] = value;
        }
      } else {
        // Line without a colon ':' only captures address if explicitly preceded by ADDRESS or ALAMAT
        // E.g. in formatnew.md:
        // ◉ ADDRESS : http://maps.google.com/?q=-3.23929,105.33874
        // SUMATERA SELATAN, KAB. OGAN KOMERING ILIR, TULUNG SELAPAN, UJUNG TANJUNG
        if (lastKey === 'ADDRESS' || lastKey === 'ALAMAT') {
          dataMap['Alamat'] = strippedLine;
          lastKey = '';
        }
      }
    }

    // Determine MSISDN
    const rawMsisdn = dataMap['MSISDN'] || '-';
    const formattedMsisdn = normalizeMsisdn(rawMsisdn);

    // Determine Age
    const ageValue = dataMap['Age'] || '0 min';

    // Determine DEVICE / IMEI
    let deviceValue = '-';
    const candidateImei = dataMap['IMEI'] || dataMap['DEVICE'];
    if (candidateImei && candidateImei !== '-' && candidateImei.toUpperCase() !== 'NULL' && candidateImei.toUpperCase() !== 'NONE') {
      deviceValue = candidateImei;
    } else {
      const candidateModel = dataMap['MODEL'];
      if (candidateModel && candidateModel !== '-' && candidateModel.toUpperCase() !== 'NULL' && candidateModel.toUpperCase() !== 'NONE') {
        deviceValue = candidateModel;
      }
    }

    // Determine Alamat
    let alamatValue = '-';
    if (dataMap['ALAMAT 1']) {
      alamatValue = dataMap['ALAMAT 1'];
    } else if (dataMap['Alamat']) {
      alamatValue = dataMap['Alamat'];
    } else if (dataMap['Province'] || dataMap['Kab'] || dataMap['Kec'] || dataMap['Kel']) {
      const parts: string[] = [];
      if (dataMap['Province']) parts.push(`PROP:${dataMap['Province']}`);
      if (dataMap['Kab']) parts.push(`KAB:${dataMap['Kab']}`);
      if (dataMap['Kec']) parts.push(`KEC:${dataMap['Kec']}`);
      if (dataMap['Kel']) parts.push(`KEL:${dataMap['Kel']}`);
      alamatValue = parts.join(',');
    } else if (dataMap['KEDIAMAN']) {
      alamatValue = dataMap['KEDIAMAN'];
    }

    // Determine Map URL
    let mapValue = dataMap['Map'];
    if (!mapValue && dataMap['LAT'] && dataMap['LONG']) {
      mapValue = `http://maps.google.com/?q=${dataMap['LAT']},${dataMap['LONG']}`;
    }
    if (!mapValue && dataMap['MAPPING_AREA']) {
      mapValue = dataMap['MAPPING_AREA'];
    }
    if (!mapValue) {
      mapValue = '-';
    }

    // Format output
    const formatted = `Tanggal: ${jakartaDate} Jam: ${jakartaTime}
${formattedMsisdn}
Age: ${ageValue}
ID: ${randomId}
DEVICE: ${deviceValue}
Alamat: ${alamatValue}
Map: ${mapValue}`;

    setProcessedData(formatted);
    setCopySuccess(false);
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(processedData);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      alert('Gagal menyalin ke clipboard');
    }
  };

  const clearAll = () => {
    setInputData('');
    setProcessedData('');
    setCopySuccess(false);
  };

  const loadSample = (type: string) => {
    switch (type) {
      case 'formatnew':
        setInputData(`WARNING!!!DILARANG MENYEBARKAN TEXT INI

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
Dilarang untuk di-share atau dibagikan ke publik.`);
        break;
      case 'cp':
        setInputData(`MSISDN: 6285232200026
Age: 0 min
LAC: 745559
CI: 21
LONG: 112.780701
LAT: -7.280161
IMSI: 510103242200026
IMEI: 35413692558418
Alamat: PROP:JAWA TIMUR,KAB:KOTA SURABAYA,KEC:MULYOREJO,KEL:KEL. MANYAR SABRANGAN
Map: http://maps.google.com/maps?q=-7.280161,112.780701`);
        break;
      case 'hijrah':
        setInputData(`🕵️ Hasil MSISDN Tracking

TANGGAL: 2025-08-15 17:28:42
MSISDN: 6285756347623
AGE: 0 min
CGI: 510-1-31392-25103619(4G)
KOORDINAT: 0.87657,124.70193
IMEI: NULL
ALAMAT: Totokrata, Minahasa Tenggara
MAPS: http://maps.google.com/maps?q=0.87657,124.70193`);
        break;
      case 'lodaya':
        setInputData(`.:: RESULT FOR 6288704276XXX ::.
2025-08-15 15:20:43

MSISDN : 6288704276XXX
PROVIDER : SMARTFREN

LATITUDE : -5.11272
LONGITUDE : 119.4231

ALAMAT : JALAN BARUKANG RAYA, GUSUNG, UJUNG TANAH
ALAMAT 1 : Jl. Barukang Raya No.124, Gusung, Makassar

MAP : https://maps.google.com/maps?q=-5.11272,119.4231`);
        break;
      default:
        break;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-md mx-auto">
        <div className="mb-4 flex items-center justify-between">
          <Link
            href="/"
            className="text-sm font-medium text-blue-600 hover:text-blue-800 flex items-center gap-1 transition"
          >
            ← Kembali ke Beranda
          </Link>
          <span className="text-xs font-semibold px-2 py-1 bg-blue-100 text-blue-800 rounded-full">
            v2.0 Universal Parser
          </span>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-6">
          <h1 className="text-2xl font-bold text-gray-800 mb-2 text-center">
            📊 Data Processor
          </h1>
          <p className="text-xs text-gray-500 text-center mb-6">
            Konversi otomatis data pelacakan/cekpos ke format standar
          </p>
          
          <div className="space-y-4">
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-medium text-gray-700">
                  Input Data
                </label>
                <div className="text-xs text-gray-400">
                  {inputData.length > 0 ? `${inputData.split('\n').length} baris` : ''}
                </div>
              </div>
              <textarea
                value={inputData}
                onChange={(e) => setInputData(e.target.value)}
                placeholder="Paste data hasil cekpos disini (format New ◉, CP, Hijrah, Lodaya, TEKAB, dll)"
                className="w-full h-48 p-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none font-mono text-sm text-black placeholder-gray-400"
              />
            </div>

            {/* Quick Sample Buttons */}
            <div>
              <span className="text-xs font-medium text-gray-500 block mb-1.5">
                ⚡ Contoh Format:
              </span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => loadSample('formatnew')}
                  className="text-xs bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-medium py-1 px-2.5 rounded border border-indigo-200 transition cursor-pointer"
                >
                  Format Baru (◉)
                </button>
                <button
                  type="button"
                  onClick={() => loadSample('cp')}
                  className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-1 px-2.5 rounded border border-gray-300 transition cursor-pointer"
                >
                  CP
                </button>
                <button
                  type="button"
                  onClick={() => loadSample('hijrah')}
                  className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-1 px-2.5 rounded border border-gray-300 transition cursor-pointer"
                >
                  Hijrah
                </button>
                <button
                  type="button"
                  onClick={() => loadSample('lodaya')}
                  className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-1 px-2.5 rounded border border-gray-300 transition cursor-pointer"
                >
                  Lodaya
                </button>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={processData}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition duration-200 shadow-md active:scale-95 cursor-pointer"
              >
                🔄 Proses Data
              </button>
              <button
                onClick={clearAll}
                className="bg-gray-500 hover:bg-gray-600 text-white font-medium py-3 px-4 rounded-lg transition duration-200 shadow-md active:scale-95 cursor-pointer"
              >
                🗑️ Clear
              </button>
            </div>

            {processedData && (
              <div className="animate-fadeIn">
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Hasil Proses
                  </label>
                  <button
                    onClick={copyToClipboard}
                    className={`px-3 py-1 rounded-md text-sm font-medium transition duration-200 cursor-pointer ${
                      copySuccess 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                    }`}
                  >
                    {copySuccess ? '✅ Tersalin!' : '📋 Salin'}
                  </button>
                </div>
                <div className="bg-gray-900 text-green-400 p-4 rounded-lg overflow-x-auto shadow-inner border border-gray-800">
                  <pre className="font-mono text-xs whitespace-pre-wrap leading-relaxed">
                    {processedData}
                  </pre>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="mt-4 text-center text-xs text-gray-600">
          💡 Mendukung format baru (◉), CP, Hijrah, Lodaya, TEKAB / Tracking Phone, & lainnya
        </div>
      </div>
    </div>
  );
}