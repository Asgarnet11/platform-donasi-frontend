import api from "@/lib/api";
import { notFound } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";
import { DonationForm } from "@/components/shared/DonationForm"; // Kita akan buat komponen ini

// Tipe data untuk profil kreator
interface CreatorProfile {
  id: string;
  display_name: string;
  description: string;
  profile_picture_url: string;
  banner_image_url: string;
  social_links: {
    twitter?: string;
    youtube?: string;
  };
}

// Fungsi untuk mengambil data di sisi server
async function getCreatorProfile(
  displayName: string
): Promise<CreatorProfile | null> {
  try {
    const response = await api.get(`/creators/${displayName}`);
    // Pastikan kita mengembalikan data dari 'response.data.data' jika ada
    return response.data.data || response.data;
  } catch (error) {
    return null;
  }
}

// Komponen Ikon Sosial (helper)
const SocialIcon = ({
  platform,
  url,
}: {
  platform: "twitter" | "youtube";
  url: string;
}) => (
  <Link
    href={url}
    target="_blank"
    rel="noopener noreferrer"
    className="text-gray-500 hover:text-gray-800"
  >
    {/* Ganti dengan ikon SVG asli nanti */}
    <span className="text-2xl">{platform === "twitter" ? "🐦" : "▶️"}</span>
  </Link>
);

export default async function CreatorPage({
  params,
}: {
  params: { displayName: string };
}) {
  const creator = await getCreatorProfile(params.displayName);

  if (!creator) {
    notFound();
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* --- Banner Image --- */}
      <div className="h-48 bg-gray-200 relative">
        {creator.banner_image_url && (
          <img
            src={creator.banner_image_url}
            alt={`${creator.display_name} banner`}
            className="w-full h-full object-cover"
          />
        )}
        <div className="absolute -bottom-16 left-1/2 -translate-x-1/2">
          <Avatar className="w-32 h-32 border-4 border-white shadow-lg">
            <AvatarImage
              src={creator.profile_picture_url}
              alt={creator.display_name}
            />
            <AvatarFallback>
              {creator.display_name.substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
        </div>
      </div>

      <div className="max-w-4xl mx-auto pt-24 pb-12 px-4">
        {/* --- Header Info --- */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold">{creator.display_name}</h1>
          <div className="flex justify-center items-center space-x-4 mt-2">
            {creator.social_links?.twitter && (
              <SocialIcon
                platform="twitter"
                url={creator.social_links.twitter}
              />
            )}
            {creator.social_links?.youtube && (
              <SocialIcon
                platform="youtube"
                url={creator.social_links.youtube}
              />
            )}
          </div>
        </div>

        {/* --- Main Content (Layout 2 Kolom) --- */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Kolom Kiri: Deskripsi */}
          <div className="md:col-span-2 bg-white p-6 rounded-lg shadow-sm">
            <h2 className="text-xl font-semibold mb-4">
              Tentang {creator.display_name}
            </h2>
            <p className="text-gray-700 leading-relaxed">
              {creator.description ||
                "Kreator ini belum menambahkan deskripsi."}
            </p>
          </div>

          {/* Kolom Kanan: Form Donasi */}
          <div className="md:col-span-1">
            <DonationForm creatorName={creator.display_name} />
          </div>
        </div>
      </div>
    </div>
  );
}
