'use client';

import { useState } from 'react';

export default function DataProcessor() {
  const [inputData, setInputData] = useState('');
  const [processedData, setProcessedData] = useState('');
  const [copySuccess, setCopySuccess] = useState(false);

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

    // Parse the input data - support all formats
    const lines = inputData.split('\n').filter(line => line.trim());
    const dataMap: { [key: string]: string } = {};
    
    // Check format types
    const isLodayaFormat = lines.some(line => line.includes('.:: RESULT'));
    const isEmojiFormat = lines.some(line => line.includes('📡') || line.includes('🏠') || line.includes('💻'));
    
    lines.forEach(line => {
      // Skip header lines, dates, and emoji headers
      if (line.includes('.:: RESULT') || 
          line.match(/^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}$/) ||
          line.includes('📡') || line.includes('🏠') || line.includes('💻') ||
          line.toLowerCase() === 'result' ||
          line.includes('NETWORK INFORMATION') || 
          line.includes('ADDRESS INFORMATION') || 
          line.includes('DEVICE INFORMATION')) {
        return;
      }
      
      // Support all formats: "- KEY : value", "KEY : value" and "KEY: value"
      let match = line.match(/^-?\s*([^:]+)\s*:\s*(.+)$/);
      if (match) {
        let key = match[1].trim().toUpperCase();
        const value = match[2].trim();
        
        // Normalize key names for all formats
        if (key === 'TANGGAL' || key === 'TIMESTAMP') return; // Skip dates
        if (key === 'PROVIDER' || key === 'BRAND' || key === 'MODEL') return; // Skip extra info
        
        // Handle different key variations
        if (key === 'PERIOD') {
          dataMap['Age'] = value;
        } else if (key === 'KOORDINAT') {
          const coords = value.split(',');
          if (coords.length === 2) {
            dataMap['LAT'] = coords[0].trim();
            dataMap['LONG'] = coords[1].trim();
          }
        } else if (key === 'LATITUDE' || key === 'LAT') {
          dataMap['LAT'] = value;
        } else if (key === 'LONGITUDE' || key === 'LONG') {
          dataMap['LONG'] = value;
        } else if (key === 'MAPS' || key === 'MAP' || key === 'LOKASI') {
          dataMap['Map'] = value;
        } else if (key === 'CELLID') {
          dataMap['CI'] = value;
        } else if (key === 'ALAMAT' || key === 'ALAMAT 1') {
          if (key === 'ALAMAT 1' || !dataMap['Alamat']) {
            dataMap['Alamat'] = value;
          }
        } else if (key === 'PROVINCE' || key === 'PROVINSI') {
          // Build address from components if not already set
          if (!dataMap['Alamat']) {
            dataMap['Province'] = value;
          }
        } else if (key === 'KAB' || key === 'KABUPATEN') {
          if (!dataMap['Alamat']) {
            dataMap['Kab'] = value;
          }
        } else if (key === 'KEC') {
          if (!dataMap['Alamat']) {
            dataMap['Kec'] = value;
          }
        } else if (key === 'KEL') {
          if (!dataMap['Alamat']) {
            dataMap['Kel'] = value;
          }
        } else if (key === 'AGE') {
          dataMap['Age'] = value;
        } else {
          dataMap[key] = value;
        }
      }
    });
    
    // Build address from components if needed
    if (!dataMap['Alamat'] && (dataMap['Province'] || dataMap['Kab'] || dataMap['Kec'] || dataMap['Kel'])) {
      const addressParts = [];
      if (dataMap['Kel']) addressParts.push('KEL: ' + dataMap['Kel']);
      if (dataMap['Kec']) addressParts.push('KEC: ' + dataMap['Kec']);
      if (dataMap['Kab']) addressParts.push('KAB: ' + dataMap['Kab']);
      if (dataMap['Province']) addressParts.push('PROP: ' + dataMap['Province']);
      dataMap['Alamat'] = addressParts.join(', ');
    }

    // Format MSISDN (mask middle digits)
    let formattedMsisdn = dataMap['MSISDN'] || '-';
    if (formattedMsisdn !== '-' && formattedMsisdn.length > 8) {
      formattedMsisdn = formattedMsisdn.substring(0, 4) + '#####' + formattedMsisdn.substring(formattedMsisdn.length - 4);
    }

    // Get device ID - check both IMEI and DEVICE fields
    const deviceId = dataMap['IMEI'] || dataMap['DEVICE'] || '-';
    const deviceValue = (deviceId === 'NULL' || deviceId === 'null' || !deviceId || deviceId === '-') ? '-' : deviceId;
    
    // Handle Age field - might not exist in lodaya format
    const ageValue = dataMap['Age'] || dataMap['AGE'] || '0 min';

    // Format the processed data according to output.md format
    const formatted = `Tanggal: ${jakartaDate} Jam: ${jakartaTime}
${formattedMsisdn}
Age: ${ageValue}
ID: ${randomId}
DEVICE: ${deviceValue}
Alamat: ${dataMap['Alamat'] || dataMap['ALAMAT'] || '-'}
Map: ${dataMap['Map'] || dataMap['MAPS'] || '-'}`;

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
        <div className="bg-white rounded-2xl shadow-xl p-6">
          <h1 className="text-2xl font-bold text-gray-800 mb-6 text-center">
            📊 Data Processor
          </h1>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Input Data 
              </label>
              <textarea
                value={inputData}
                onChange={(e) => setInputData(e.target.value)}
                placeholder="Paste data disini"
                className="w-full h-48 p-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none font-mono text-sm text-black placeholder-gray-400"
              />
            </div>

            <div className="flex gap-2">
              <button
                onClick={processData}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition duration-200 shadow-md active:scale-95"
              >
                🔄 Proses Data
              </button>
              <button
                onClick={clearAll}
                className="bg-gray-500 hover:bg-gray-600 text-white font-medium py-3 px-4 rounded-lg transition duration-200 shadow-md active:scale-95"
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
                    className={`px-3 py-1 rounded-md text-sm font-medium transition duration-200 ${
                      copySuccess 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                    }`}
                  >
                    {copySuccess ? '✅ Tersalin!' : '📋 Salin'}
                  </button>
                </div>
                <div className="bg-gray-900 text-green-400 p-4 rounded-lg overflow-x-auto">
                  <pre className="font-mono text-xs whitespace-pre-wrap">
                    {processedData}
                  </pre>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="mt-4 text-center text-xs text-gray-600">
          💡 Data parser
        </div>
      </div>
    </div>
  );
}