import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">
              📱 Mobile Data Tools
            </h1>
            <p className="text-gray-600">
              Aplikasi pemrosesan data pelanggan
            </p>
          </div>

          <div className="space-y-4">
            <Link
              href="/data-processor"
              className="block w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-4 px-6 rounded-lg transition duration-200 shadow-md text-center active:scale-95"
            >
              <span className="text-xl mr-2">📊</span>
              Data Processor
              <p className="text-sm mt-1 opacity-90">
                Proses format Cek Nomor (✅), CP, Format Baru (◉), Lodaya, Hijrah, dll. dengan timestamp Jakarta
              </p>
            </Link>
          </div>

          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-center text-xs text-gray-500">
              Dibuat dengan Next.js & Tailwind CSS
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
