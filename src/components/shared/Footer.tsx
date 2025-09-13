import { Sparkles } from "lucide-react";
import Link from "next/link";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-100 border-t mt-12">
      {/* <div className="container mx-auto py-6 px-4 text-center text-gray-600">
        <div className="flex justify-center space-x-6 mb-4">
          <Link href="/terms" className="text-sm hover:underline">
            Syarat & Ketentuan
          </Link>
          <Link href="/privacy" className="text-sm hover:underline">
            Kebijakan Privasi
          </Link>
          <Link href="/explore" className="text-sm hover:underline">
            Eksplorasi Kreator
          </Link>
        </div>
        <p className="text-sm">
          © {currentYear} Platform Donasi Anda. All Rights Reserved.
        </p>
      </div> */}
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold">CreatorSupport</span>
            </div>
            <p className="text-gray-400 max-w-md">
              Platform terpercaya untuk mendukung kreator konten di seluruh
              dunia. Membangun komunitas yang saling mendukung dan menghargai
              karya kreatif.
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Platform</h4>
            <ul className="space-y-2 text-gray-400">
              <li>
                <Link
                  href="/explore"
                  className="hover:text-white transition-colors"
                >
                  Jelajahi Kreator
                </Link>
              </li>
              <li>
                <Link
                  href="/categories"
                  className="hover:text-white transition-colors"
                >
                  Kategori
                </Link>
              </li>
              <li>
                <Link
                  href="/trending"
                  className="hover:text-white transition-colors"
                >
                  Trending
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Dukungan</h4>
            <ul className="space-y-2 text-gray-400">
              <li>
                <Link
                  href="/help"
                  className="hover:text-white transition-colors"
                >
                  Bantuan
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="hover:text-white transition-colors"
                >
                  Kontak
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="hover:text-white transition-colors"
                >
                  Privasi
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-400">
          <p>&copy; 2024 CreatorSupport. Semua hak cipta dilindungi.</p>
        </div>
      </div>
    </footer>
  );
}
