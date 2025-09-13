import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-center p-4">
      <h1 className="text-9xl font-black text-gray-200">404</h1>
      <p className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
        Halaman Tidak Ditemukan
      </p>
      <p className="mt-4 text-gray-500">
        Maaf, kami tidak dapat menemukan halaman yang Anda cari.
      </p>
      <Link href="/" className="mt-6">
        <Button>Kembali ke Halaman Depan</Button>
      </Link>
    </div>
  );
}
