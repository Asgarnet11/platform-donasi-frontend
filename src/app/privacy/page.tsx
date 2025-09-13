import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function TermsPage() {
  return (
    <div className="container mx-auto py-12 px-4">
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle className="text-3xl">Syarat & Ketentuan</CardTitle>
          <p className="text-gray-500 text-sm">
            Terakhir diperbarui: 14 September 2025
          </p>
        </CardHeader>
        <CardContent className="prose max-w-none">
          <h2>1. Pendahuluan</h2>
          <p>
            Selamat datang di Platform Donasi Kami. Syarat dan ketentuan ini
            menguraikan aturan dan regulasi untuk penggunaan website kami.
          </p>

          <h2>2. Donasi</h2>
          <p>
            Semua donasi yang dilakukan melalui platform ini bersifat final dan
            tidak dapat dikembalikan. Kami memfasilitasi pembayaran dari Anda ke
            kreator...
          </p>

          <h2>3. Akun Kreator</h2>
          <p>
            Anda bertanggung jawab untuk menjaga kerahasiaan akun dan password
            Anda. Setiap aktivitas yang terjadi di bawah akun Anda adalah
            tanggung jawab Anda...
          </p>

          {/* ... Lanjutkan dengan isi konten Anda ... */}
        </CardContent>
      </Card>
    </div>
  );
}
