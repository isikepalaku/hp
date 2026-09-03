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

    // Check for seconds: e.g. "0 SECONDS", "45 sec", "120 seconds", "0s", "4 detik"
    const secMatch = clean.match(/^(\d+)\s*(?:sec(?:ond)?s?|s|detik)\b/i);
    if (secMatch) {
      const sec = parseInt(secMatch[1], 10);
      if (sec === 0) return '0 min';
      if (sec < 60) return `${sec} sec`;
      return `${Math.round(sec / 60)} min`;
    }

    // Check for minutes: e.g. "0 mins 2026-09-01 15:19", "0 min", "9 mins", "15 minutes", "5m", "5 menit"
    const minMatch = clean.match(/^(\d+)\s*(?:min(?:ute)?s?|m|menit)\b/i);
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

    // Direct numeric check e.g. "30"
    if (/^\d+$/.test(clean)) {
      return `${clean} min`;
    }

    return clean;
  };

  const isEmptyValue = (val: string | undefined): boolean => {
    if (!val) return true;
    const clean = val.trim().toUpperCase();
    return (
      clean === '' ||
      clean === '-' ||
      clean === 'NULL' ||
      clean === 'NONE' ||
      clean === 'TIDAK ADA DATA' ||
      clean === 'TIDAK ADA' ||
      clean === 'NO DATA' ||
      clean === 'N/A' ||
      clean === 'NOT AVAILABLE' ||
      clean === 'UNKNOWN'
    );
  };

  const normalizeMsisdn = (rawMsisdn: string): string => {
    if (!rawMsisdn || rawMsisdn === '-') return '-';
    // Remove leading/trailing spaces, quotes, + sign
    let cleaned = rawMsisdn.replace(/[\s+"]/g, '');
    if (cleaned.startsWith('08')) {
      cleaned = '628' + cleaned.slice(2);
    }
    if (cleaned.length > 8) {
      return cleaned.substring(0, 4) + '#####' + cleaned.substring(cleaned.length - 4);
    }
    return cleaned;
  };

  const isDividerOrNoise = (line: string): boolean => {
    const trimmed = line.trim();
    if (!trimmed) return true;

    // Check divider patterns (---, ───, ===, ***, ~~~, ━━━, etc.)
    if (/^[-—─━_=*~–\s]{3,}$/.test(trimmed)) return true;

    // Check warning, disclaimer, header banners, provider headers, section headers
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
      lower.includes('hasil cek nomor') ||
      lower.includes('confidential data') ||
      lower.includes('confidential') ||
      lower.includes('law enforcement') ||
      lower.includes('data perangkat') ||
      lower.includes('data seluler') ||
      lower.includes('data lokasi') ||
      lower.includes('sisa limit') ||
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
      lower.startsWith('🕵️') ||
      lower.startsWith('✅')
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
      // "* NO: 6285726847238" -> "NO: 6285726847238"
      // "・ MSISDN : 6285136416925" -> "MSISDN : 6285136416925"
      const strippedLine = originalLine
        .replace(/^[\s•●◉○■◆□▲▼►◄\-\*>\+~#⚜️📡🏠💻🕵️📱🔍📍✅📊📶🌐・·]+/, '')
        .trim();

      const colonIdx = strippedLine.indexOf(':');

      if (colonIdx !== -1) {
        const rawKey = strippedLine.slice(0, colonIdx).trim().toUpperCase();
        // Remove markdown formatting wrappers if any, e.g. *NO* -> NO
        const key = rawKey.replace(/^[*_`]+|[*_`]+$/g, '').trim();
        let value = strippedLine.slice(colonIdx + 1).trim();
        value = value.replace(/^[*_`]+|[*_`]+$/g, '').trim();

        // Skip metadata lines that shouldn't override standard fields
        if (key === 'TANGGAL' || key === 'TIMESTAMP' || key === 'WHATSAPP' || key === 'DIPERIKSA' || key === 'UPDATE') continue;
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
          key === 'NOMOR TELEPON' ||
          key === 'NOMOR' ||
          key === 'NO' ||
          key === 'NO.' ||
          key === 'NUMBER'
        ) {
          if (!isEmptyValue(value)) {
            // Prioritize numbers starting with '62' if overwriting or if unset
            if (!dataMap['MSISDN'] || (!dataMap['MSISDN'].startsWith('62') && value.startsWith('62'))) {
              dataMap['MSISDN'] = value;
            } else if (!dataMap['MSISDN']) {
              dataMap['MSISDN'] = value;
            }
          }
        } else if (
          key === 'TERAKHIR AKTIF' ||
          key === 'PERIOD' ||
          key === 'AGE' ||
          key === 'LAST ACTIVE' ||
          key === 'LAST SEEN' ||
          key === 'DURASI'
        ) {
          if (!isEmptyValue(value)) {
            dataMap['Age'] = normalizeAge(value);
          }
        } else if (
          key === 'DATA IMEI' ||
          key === 'IMEI' ||
          key === 'DEVICE IMEI' ||
          key === 'NO IMEI' ||
          key === 'NOMOR IMEI'
        ) {
          if (!isEmptyValue(value)) {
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
          key === 'TIPE HP' ||
          key === 'DEVICE'
        ) {
          if (!isEmptyValue(value)) {
            dataMap['MODEL'] = value;
          }
        } else if (
          key === 'GOOGLE MAPS' ||
          key === 'MAPS' ||
          key === 'MAP' ||
          key === 'GOOGLE MAP' ||
          key === 'LINK MAPS' ||
          key === 'LINK MAP' ||
          key === 'URL MAPS'
        ) {
          if (!isEmptyValue(value)) {
            dataMap['Map'] = value;
          }
        } else if (key === 'LOKASI' || key === 'LOCATION') {
          if (!isEmptyValue(value)) {
            if (/^https?:\/\//i.test(value) || value.includes('maps.google') || value.includes('google.com/maps')) {
              dataMap['Map'] = value;
            } else if (!dataMap['Alamat'] && !dataMap['ALAMAT OSM']) {
              dataMap['Alamat'] = value;
            }
          }
        } else if (key.startsWith('MAPPING AREA') || key.startsWith('MAPPING_AREA')) {
          if (!isEmptyValue(value)) {
            dataMap['MAPPING_AREA'] = value;
          }
        } else if (key === 'KOORDINAT') {
          if (!isEmptyValue(value)) {
            const coords = value.split(',');
            if (coords.length === 2) {
              dataMap['LAT'] = coords[0].trim();
              dataMap['LONG'] = coords[1].trim();
            }
          }
        } else if (key === 'LATITUDE' || key === 'LAT' || key === 'LATI') {
          if (!isEmptyValue(value)) dataMap['LAT'] = value;
        } else if (key === 'LONGITUDE' || key === 'LONG' || key === 'LON' || key === 'LNG') {
          if (!isEmptyValue(value)) dataMap['LONG'] = value;
        } else if (key === 'CELLID' || key === 'CID') {
          if (!isEmptyValue(value)) dataMap['CI'] = value;
        } else if (key === 'ALAMAT 1') {
          if (!isEmptyValue(value)) dataMap['ALAMAT 1'] = value;
        } else if (
          key === 'ALAMAT OSM' ||
          key === 'ALAMAT_OSM' ||
          key === 'OSM' ||
          key === 'ALAMAT GOOGLE' ||
          key === 'ALAMAT MAPS'
        ) {
          if (!isEmptyValue(value)) dataMap['ALAMAT OSM'] = value;
        } else if (
          key === 'ALAMAT' ||
          key === 'ALAMAT LENGKAP' ||
          key === 'ADDRESS' ||
          key === 'ALAMAT TKP' ||
          key === 'POSISI'
        ) {
          if (!isEmptyValue(value)) {
            // If the address value is a map URL, treat it as Map URL
            if (/^https?:\/\//i.test(value) || value.includes('maps.google') || value.includes('google.com/maps')) {
              dataMap['Map'] = value;
            } else {
              dataMap['Alamat'] = value;
            }
          }
        } else if (key === 'KEDIAMAN') {
          if (!isEmptyValue(value)) dataMap['KEDIAMAN'] = value;
        } else if (key === 'PROVINCE' || key === 'PROVINSI' || key === 'PROP') {
          if (!isEmptyValue(value)) dataMap['Province'] = value;
        } else if (key === 'KAB' || key === 'KABUPATEN' || key === 'KOTA') {
          if (!isEmptyValue(value)) dataMap['Kab'] = value;
        } else if (key === 'KEC' || key === 'KECAMATAN') {
          if (!isEmptyValue(value)) dataMap['Kec'] = value;
        } else if (key === 'KEL' || key === 'KELURAHAN' || key === 'DESA') {
          if (!isEmptyValue(value)) dataMap['Kel'] = value;
        } else {
          if (!isEmptyValue(value)) dataMap[key] = value;
        }
      } else {
        // Check for standalone relative time lines, e.g. "Lokasi diperbarui 4 detik lalu", "diperbarui 10 menit lalu"
        const timeAgoMatch = strippedLine.match(/(?:diperbarui|terakhir\s+aktif|last\s+seen|update)\s+(\d+)\s*(detik|sec(?:ond)?s?|s|menit|min(?:ute)?s?|m|jam|hour(?:s)?|h)\b/i);
        if (timeAgoMatch) {
          const num = timeAgoMatch[1];
          const unit = timeAgoMatch[2].toLowerCase();
          dataMap['Age'] = normalizeAge(`${num} ${unit}`);
          continue;
        }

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
    if (candidateImei && !isEmptyValue(candidateImei)) {
      deviceValue = candidateImei;
    } else {
      const candidateModel = dataMap['MODEL'];
      if (candidateModel && !isEmptyValue(candidateModel)) {
        deviceValue = candidateModel;
      }
    }

    // Determine Alamat
    let alamatValue = '-';
    if (dataMap['ALAMAT 1']) {
      alamatValue = dataMap['ALAMAT 1'];
    } else if (dataMap['ALAMAT OSM']) {
      alamatValue = dataMap['ALAMAT OSM'];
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
                placeholder="Paste data hasil cekpos disini (format Cek Nomor ✅, New ◉, CP, Hijrah, Lodaya, TEKAB, dll)"
                className="w-full h-48 p-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none font-mono text-sm text-black placeholder-gray-400"
              />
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
          💡 Mendukung format Cek Nomor (✅), format baru (◉), CP, Hijrah, Lodaya, TEKAB / Tracking Phone, & lainnya
        </div>
      </div>
    </div>
  );
}