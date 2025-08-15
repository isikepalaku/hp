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

    // Parse the input data
    const lines = inputData.split('\n').filter(line => line.trim());
    const dataMap: { [key: string]: string } = {};
    
    lines.forEach(line => {
      const match = line.match(/^([^:]+):\s*(.+)$/);
      if (match) {
        const key = match[1].trim();
        const value = match[2].trim();
        dataMap[key] = value;
      }
    });

    // Format MSISDN (mask middle digits)
    let formattedMsisdn = dataMap['MSISDN'] || '-';
    if (formattedMsisdn !== '-' && formattedMsisdn.length > 8) {
      formattedMsisdn = formattedMsisdn.substring(0, 4) + '#####' + formattedMsisdn.substring(formattedMsisdn.length - 4);
    }

    // Format the processed data according to output.md format
    const formatted = `Tanggal: ${jakartaDate} Jam: ${jakartaTime}
${formattedMsisdn}
Age: ${dataMap['Age'] || '-'}
ID: ${randomId}
DEVICE: ${dataMap['IMEI'] || '-'}
Alamat: ${dataMap['Alamat'] || '-'}
Map: ${dataMap['Map'] || '-'}`;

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
                Input Data (Format CP)
              </label>
              <textarea
                value={inputData}
                onChange={(e) => setInputData(e.target.value)}
                placeholder="Paste data disini...
MSISDN: 6285232200026
Age: 0 min
LAC: 745559
..."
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
          💡 Tip: Data akan diproses dengan waktu Jakarta (WIB)
        </div>
      </div>
    </div>
  );
}