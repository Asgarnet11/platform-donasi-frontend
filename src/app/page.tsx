import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import {
  Heart,
  Users,
  Globe,
  Sparkles,
  ArrowRight,
  Star,
  TrendingUp,
} from "lucide-react";

export default function HomePage() {
  const features = [
    {
      icon: Globe,
      title: "Global Reach",
      description:
        "Mendukung kreator dari seluruh dunia dengan berbagai mata uang",
    },
    {
      icon: Heart,
      title: "Mudah & Aman",
      description:
        "Proses donasi yang simpel dengan sistem keamanan tingkat tinggi",
    },
    {
      icon: Users,
      title: "Komunitas",
      description: "Bergabung dengan jutaan pendukung kreator di platform kami",
    },
  ];

  const stats = [
    { label: "Total Kreator", value: "50K+", icon: Users },
    { label: "Donasi Terkumpul", value: "$2.5M+", icon: TrendingUp },
    { label: "Negara", value: "120+", icon: Globe },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
      {/* Navigation */}
      <nav className="w-full px-4 py-6 md:px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">
              CreatorSupport
            </span>
          </div>

          <div className="hidden md:flex items-center space-x-4">
            <Link
              href="/explore"
              className="text-gray-600 hover:text-gray-900 transition-colors"
            >
              Jelajahi
            </Link>
            <Link
              href="/about"
              className="text-gray-600 hover:text-gray-900 transition-colors"
            >
              Tentang
            </Link>
            <Link href="/login">
              <Button variant="outline" size="sm">
                Masuk
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 md:px-6">
        <section className="text-center py-20 md:py-32">
          <div className="max-w-4xl mx-auto">
            <Badge
              variant="secondary"
              className="mb-6 px-4 py-2 text-sm font-medium"
            >
              Platform Donasi Terpercaya
            </Badge>

            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight text-gray-900 mb-6 leading-tight">
              Dukung Kreator
              <span className="block bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Favorit Anda
              </span>
            </h1>

            <p className="max-w-2xl mx-auto text-lg md:text-xl text-gray-600 mb-12 leading-relaxed">
              Platform donasi global yang memudahkan Anda memberikan apresiasi
              kepada para streamer, seniman, dan kreator konten dari seluruh
              dunia dengan aman dan mudah.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link href="/explore">
                <Button
                  size="lg"
                  className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-3 text-lg font-medium"
                >
                  Cari Kreator
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>

              <Link href="/register">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full sm:w-auto px-8 py-3 text-lg font-medium border-2 hover:bg-gray-50"
                >
                  Daftar sebagai Kreator
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-16 border-y border-gray-100">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="flex justify-center mb-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <stat.icon className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-2">
                  {stat.value}
                </div>
                <div className="text-gray-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Mengapa Memilih Platform Kami?
            </h2>
            <p className="max-w-2xl mx-auto text-lg text-gray-600">
              Kami menyediakan solusi terbaik untuk mendukung kreator dengan
              fitur-fitur unggulan
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {features.map((feature, index) => (
              <Card
                key={index}
                className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
              >
                <CardHeader className="text-center pb-4">
                  <div className="w-16 h-16 bg-gradient-to-r from-blue-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <feature.icon className="w-8 h-8 text-blue-600" />
                  </div>
                  <CardTitle className="text-xl font-semibold text-gray-900">
                    {feature.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                  <CardDescription className="text-gray-600 leading-relaxed">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20">
          <Card className="bg-gradient-to-r from-blue-600 to-purple-600 border-0 text-white">
            <CardContent className="text-center py-16 px-8">
              <Star className="w-12 h-12 mx-auto mb-6 text-yellow-300" />
              <h3 className="text-2xl md:text-3xl font-bold mb-4">
                Siap Mendukung Kreator Favorit Anda?
              </h3>
              <p className="text-lg text-blue-100 mb-8 max-w-2xl mx-auto">
                Bergabunglah dengan ribuan pendukung lainnya dan mulai
                memberikan apresiasi kepada kreator yang menginspirasi Anda
                setiap hari.
              </p>
              <Link href="/explore">
                <Button
                  size="lg"
                  variant="secondary"
                  className="bg-white text-blue-600 hover:bg-gray-50 px-8 py-3 text-lg font-medium"
                >
                  Mulai Sekarang
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  );
}
