"use client";

import { useUserStore } from "@/stores/useUserStore";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import api from "@/lib/api";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Wallet,
  User,
  ExternalLink,
  Copy,
  TrendingUp,
  DollarSign,
  Users,
  Calendar,
  Settings,
  CreditCard,
  History,
  LogOut,
  Bell,
  ChevronRight,
  Heart,
  Eye,
  Star,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Wallet {
  balance: number;
  total_received?: number;
  pending_amount?: number;
}

interface DashboardStats {
  total_donations: number;
  total_supporters: number;
  this_month_earnings: number;
  profile_views: number;
}

interface RecentDonation {
  id: string;
  amount: number;
  supporter_name?: string;
  message?: string;
  created_at: string;
}

export default function DashboardPage() {
  const { user, logout } = useUserStore();
  const router = useRouter();

  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentDonations, setRecentDonations] = useState<RecentDonation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!user) {
      toast.error("Silakan login terlebih dahulu");
      router.push("/login");
      return;
    }

    const fetchDashboardData = async () => {
      try {
        const [walletRes, statsRes, donationsRes] = await Promise.all([
          api.get("/api/wallet"),
          api.get("/api/dashboard/stats"),
          api.get("/api/donations/recent?limit=5"),
        ]);

        setWallet(walletRes.data.data);
        setStats(statsRes.data.data);
        setRecentDonations(donationsRes.data.data || []);
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
        toast.error("Gagal memuat data dashboard");
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, [user, router]);

  const handleLogout = () => {
    logout();
    toast.success("Berhasil logout");
    router.push("/login");
  };

  const copyToClipboard = async () => {
    const publicUrl = `${window.location.origin}/${
      user?.display_name || user?.email
    }`;

    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      toast.success("Link berhasil disalin!");

      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      // Fallback for older browsers
      const textArea = document.createElement("textarea");
      textArea.value = publicUrl;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);

      setCopied(true);
      toast.success("Link berhasil disalin!");
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Selamat Pagi";
    if (hour < 17) return "Selamat Siang";
    return "Selamat Malam";
  };

  if (!user || isLoading) {
    return <DashboardSkeleton />;
  }

  const publicUrl = `${
    typeof window !== "undefined" ? window.location.origin : ""
  }/${user.display_name || user.email}`;
  const hasCompletedProfile = user.display_name && user.description;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <User className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-gray-900">
                  {getGreeting()},{" "}
                  {user.display_name || user.email?.split("@")[0]}!
                </h1>
                <p className="text-sm text-gray-600">
                  Selamat datang di dashboard kreator Anda
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <Button variant="ghost" size="sm" className="relative">
                <Bell className="w-4 h-4" />
                <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </Button>
              <Button onClick={handleLogout} variant="outline" size="sm">
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Profile Completion Alert */}
        {!hasCompletedProfile && (
          <Alert className="mb-8 border-blue-200 bg-blue-50">
            <Star className="h-4 w-4 text-blue-600" />
            <AlertDescription className="text-blue-800">
              Lengkapi profil Anda untuk mendapatkan lebih banyak donasi!{" "}
              <Link
                href="/dashboard/profile"
                className="font-medium underline hover:no-underline"
              >
                Edit profil sekarang
              </Link>
            </AlertDescription>
          </Alert>
        )}

        <div className="grid gap-8">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="shadow-sm border-0 bg-white/80 backdrop-blur-sm">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">
                      Saldo Tersedia
                    </p>
                    <p className="text-2xl font-bold text-gray-900">
                      {wallet ? formatCurrency(wallet.balance) : "Rp 0"}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <Wallet className="w-6 h-6 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm border-0 bg-white/80 backdrop-blur-sm">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">
                      Total Donasi
                    </p>
                    <p className="text-2xl font-bold text-gray-900">
                      {stats?.total_donations || 0}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Heart className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm border-0 bg-white/80 backdrop-blur-sm">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">
                      Pendukung
                    </p>
                    <p className="text-2xl font-bold text-gray-900">
                      {stats?.total_supporters || 0}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <Users className="w-6 h-6 text-purple-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm border-0 bg-white/80 backdrop-blur-sm">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">
                      Bulan Ini
                    </p>
                    <p className="text-2xl font-bold text-gray-900">
                      {stats
                        ? formatCurrency(stats.this_month_earnings)
                        : "Rp 0"}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-orange-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Actions */}
            <div className="lg:col-span-2 space-y-6">
              {/* Quick Actions */}
              <Card className="shadow-sm border-0 bg-white/80 backdrop-blur-sm">
                <CardHeader className="border-b border-gray-100">
                  <CardTitle className="flex items-center space-x-2">
                    <Settings className="w-5 h-5" />
                    <span>Kelola Akun</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <Link href="/dashboard/profile">
                      <Button
                        variant="outline"
                        className="w-full h-auto p-4 justify-start hover:bg-blue-50 hover:border-blue-200"
                      >
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                            <User className="w-5 h-5 text-blue-600" />
                          </div>
                          <div className="text-left">
                            <div className="font-medium">Edit Profil</div>
                            <div className="text-xs text-gray-500">
                              Kelola info publik
                            </div>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 ml-auto" />
                      </Button>
                    </Link>

                    <Link href="/dashboard/payouts">
                      <Button
                        variant="outline"
                        className="w-full h-auto p-4 justify-start hover:bg-green-50 hover:border-green-200"
                      >
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                            <CreditCard className="w-5 h-5 text-green-600" />
                          </div>
                          <div className="text-left">
                            <div className="font-medium">Tarik Dana</div>
                            <div className="text-xs text-gray-500">
                              Payout ke bank
                            </div>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 ml-auto" />
                      </Button>
                    </Link>

                    <Link href="/dashboard/transactions">
                      <Button
                        variant="outline"
                        className="w-full h-auto p-4 justify-start hover:bg-purple-50 hover:border-purple-200"
                      >
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                            <History className="w-5 h-5 text-purple-600" />
                          </div>
                          <div className="text-left">
                            <div className="font-medium">Riwayat Donasi</div>
                            <div className="text-xs text-gray-500">
                              Lihat semua transaksi
                            </div>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 ml-auto" />
                      </Button>
                    </Link>

                    <Link href="/dashboard/analytics">
                      <Button
                        variant="outline"
                        className="w-full h-auto p-4 justify-start hover:bg-orange-50 hover:border-orange-200"
                      >
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                            <Eye className="w-5 h-5 text-orange-600" />
                          </div>
                          <div className="text-left">
                            <div className="font-medium">Analitik</div>
                            <div className="text-xs text-gray-500">
                              Statistik detail
                            </div>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 ml-auto" />
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>

              {/* Recent Donations */}
              <Card className="shadow-sm border-0 bg-white/80 backdrop-blur-sm">
                <CardHeader className="border-b border-gray-100">
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center space-x-2">
                      <Heart className="w-5 h-5" />
                      <span>Donasi Terbaru</span>
                    </CardTitle>
                    <Link href="/dashboard/transactions">
                      <Button variant="ghost" size="sm">
                        Lihat Semua
                        <ChevronRight className="w-4 h-4 ml-1" />
                      </Button>
                    </Link>
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  {recentDonations.length > 0 ? (
                    <div className="space-y-4">
                      {recentDonations.map((donation, index) => (
                        <div key={donation.id}>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <div className="w-10 h-10 bg-gradient-to-r from-pink-100 to-red-100 rounded-full flex items-center justify-center">
                                <Heart className="w-5 h-5 text-red-500" />
                              </div>
                              <div>
                                <div className="font-medium">
                                  {donation.supporter_name || "Anonymous"}
                                </div>
                                <div className="text-sm text-gray-500">
                                  {formatDate(donation.created_at)}
                                </div>
                                {donation.message && (
                                  <div className="text-sm text-gray-600 mt-1 italic">
                                    "{donation.message}"
                                  </div>
                                )}
                              </div>
                            </div>
                            <Badge variant="secondary" className="font-medium">
                              {formatCurrency(donation.amount)}
                            </Badge>
                          </div>
                          {index < recentDonations.length - 1 && (
                            <Separator className="mt-4" />
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <Heart className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                      <p>Belum ada donasi masuk</p>
                      <p className="text-sm">
                        Bagikan link profil Anda untuk mendapatkan donasi
                        pertama!
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Public Profile Card */}
              <Card className="shadow-sm border-0 bg-white/80 backdrop-blur-sm">
                <CardHeader className="border-b border-gray-100">
                  <CardTitle className="flex items-center space-x-2">
                    <ExternalLink className="w-5 h-5" />
                    <span>Halaman Publik</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                  <p className="text-sm text-gray-600">
                    Bagikan link ini agar orang lain bisa memberikan donasi
                    kepada Anda.
                  </p>

                  <div className="flex items-center space-x-2">
                    <Input value={publicUrl} readOnly className="text-sm" />
                    <Button
                      onClick={copyToClipboard}
                      size="sm"
                      variant="outline"
                      className={cn(
                        "flex-shrink-0",
                        copied && "bg-green-50 border-green-200"
                      )}
                    >
                      {copied ? (
                        <span className="text-green-600 text-xs">
                          Tersalin!
                        </span>
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </Button>
                  </div>

                  <Link
                    href={`/${user.display_name || user.email}`}
                    target="_blank"
                  >
                    <Button variant="outline" size="sm" className="w-full">
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Lihat Halaman
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              {/* Balance Details */}
              {wallet && (
                <Card className="shadow-sm border-0 bg-white/80 backdrop-blur-sm">
                  <CardHeader className="border-b border-gray-100">
                    <CardTitle className="flex items-center space-x-2">
                      <DollarSign className="w-5 h-5" />
                      <span>Detail Saldo</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">
                        Saldo tersedia
                      </span>
                      <span className="font-medium">
                        {formatCurrency(wallet.balance)}
                      </span>
                    </div>

                    {wallet.total_received && (
                      <>
                        <Separator />
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">
                            Total diterima
                          </span>
                          <span className="font-medium">
                            {formatCurrency(wallet.total_received)}
                          </span>
                        </div>
                      </>
                    )}

                    {wallet.pending_amount && wallet.pending_amount > 0 && (
                      <>
                        <Separator />
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">
                            Sedang diproses
                          </span>
                          <span className="font-medium text-orange-600">
                            {formatCurrency(wallet.pending_amount)}
                          </span>
                        </div>
                      </>
                    )}

                    {wallet.balance >= 50000 && (
                      <Link href="/dashboard/payouts">
                        <Button className="w-full mt-4 bg-green-600 hover:bg-green-700">
                          <CreditCard className="w-4 h-4 mr-2" />
                          Tarik Dana
                        </Button>
                      </Link>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const DashboardSkeleton = () => (
  <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30">
    <div className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-4">
            <Skeleton className="w-10 h-10 rounded-lg" />
            <div>
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-4 w-64 mt-1" />
            </div>
          </div>
          <Skeleton className="h-9 w-20" />
        </div>
      </div>
    </div>

    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="shadow-sm border-0 bg-white/80">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-8 w-20" />
                </div>
                <Skeleton className="w-12 h-12 rounded-lg" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card className="shadow-sm border-0 bg-white/80">
            <CardHeader>
              <Skeleton className="h-6 w-32" />
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid sm:grid-cols-2 gap-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-20 w-full" />
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm border-0 bg-white/80">
            <CardHeader>
              <Skeleton className="h-6 w-40" />
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Skeleton className="w-10 h-10 rounded-full" />
                      <div className="space-y-1">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-3 w-32" />
                      </div>
                    </div>
                    <Skeleton className="h-6 w-20" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="shadow-sm border-0 bg-white/80">
            <CardHeader>
              <Skeleton className="h-6 w-32" />
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-9 w-full" />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  </div>
);
