"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter } from "next/navigation";
import { useUserStore } from "@/stores/useUserStore";
import api from "@/lib/api";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  ArrowLeft,
  Wallet,
  CreditCard,
  Building2,
  User,
  DollarSign,
  Clock,
  AlertTriangle,
  CheckCircle,
  Send,
} from "lucide-react";
import { cn } from "@/lib/utils";

const bankOptions = [
  { code: "BCA", name: "Bank Central Asia (BCA)", icon: "🏦" },
  { code: "MANDIRI", name: "Bank Mandiri", icon: "🏛️" },
  { code: "BNI", name: "Bank Negara Indonesia (BNI)", icon: "🏢" },
  { code: "BRI", name: "Bank Rakyat Indonesia (BRI)", icon: "🏪" },
  { code: "CIMB", name: "CIMB Niaga", icon: "🏬" },
  { code: "PERMATA", name: "Bank Permata", icon: "💎" },
  { code: "DANAMON", name: "Bank Danamon", icon: "🏦" },
  { code: "OCBC", name: "OCBC NISP", icon: "🏛️" },
];

const payoutFormSchema = z.object({
  amount: z.coerce
    .number({ invalid_type_error: "Masukkan nominal yang valid" })
    .positive({ message: "Jumlah harus lebih dari 0" })
    .min(50000, { message: "Minimal penarikan Rp 50.000" })
    .max(50000000, { message: "Maksimal penarikan Rp 50.000.000" }),
  bank_code: z.string({ required_error: "Pilih bank tujuan" }),
  account_number: z
    .string()
    .min(8, { message: "Nomor rekening minimal 8 digit" })
    .max(20, { message: "Nomor rekening maksimal 20 digit" })
    .regex(/^\d+$/, { message: "Nomor rekening hanya boleh angka" }),
  account_name: z
    .string()
    .min(3, { message: "Nama minimal 3 karakter" })
    .max(50, { message: "Nama maksimal 50 karakter" })
    .regex(/^[a-zA-Z\s]+$/, { message: "Nama hanya boleh huruf dan spasi" }),
});

type PayoutFormValues = z.infer<typeof payoutFormSchema>;

interface Wallet {
  balance: number;
  pending_amount?: number;
  last_payout?: string;
}

interface PayoutHistory {
  id: string;
  amount: number;
  status: "pending" | "completed" | "failed";
  bank_name: string;
  created_at: string;
}

export default function PayoutPage() {
  const router = useRouter();
  const { user } = useUserStore();
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [recentPayouts, setRecentPayouts] = useState<PayoutHistory[]>([]);

  const form = useForm<PayoutFormValues>({
    resolver: zodResolver(payoutFormSchema),
    mode: "onChange",
  });

  const watchAmount = form.watch("amount");
  const watchBankCode = form.watch("bank_code");

  useEffect(() => {
    if (!user) {
      toast.error("Silakan login terlebih dahulu");
      router.push("/login");
      return;
    }

    const fetchData = async () => {
      try {
        const [walletRes, payoutRes] = await Promise.all([
          api.get("/api/wallet"),
          api.get("/api/payouts/history?limit=3"),
        ]);

        setWallet(walletRes.data.data);
        setRecentPayouts(payoutRes.data.data || []);
      } catch (error) {
        console.error("Failed to fetch data:", error);
        toast.error("Gagal memuat data wallet");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [user, router]);

  const calculateFee = (amount: number) => {
    // Fee 2.5% + Rp 2.500
    const percentageFee = amount * 0.025;
    const fixedFee = 2500;
    return Math.ceil(percentageFee + fixedFee);
  };

  const netAmount = watchAmount ? watchAmount - calculateFee(watchAmount) : 0;

  async function onSubmit(values: PayoutFormValues) {
    if (wallet && values.amount > wallet.balance) {
      form.setError("amount", { message: "Saldo tidak mencukupi" });
      return;
    }

    setIsSubmitting(true);
    const toastId = toast.loading("Memproses permintaan penarikan...");

    try {
      const selectedBank = bankOptions.find(
        (bank) => bank.code === values.bank_code
      );

      await api.post("/api/payouts", {
        ...values,
        bank_name: selectedBank?.name,
      });

      toast.dismiss(toastId);
      toast.success("Permintaan penarikan berhasil dikirim!");

      // Reset form
      form.reset();

      // Refresh wallet data
      const walletRes = await api.get("/api/wallet");
      setWallet(walletRes.data.data);

      // Redirect after delay
      setTimeout(() => {
        router.push("/dashboard/payouts");
      }, 2000);
    } catch (err: any) {
      console.error("Payout error:", err);
      toast.dismiss(toastId);

      const errorMessage = err.response?.data?.error;
      if (errorMessage?.includes("insufficient")) {
        toast.error("Saldo tidak mencukupi untuk penarikan");
      } else if (errorMessage?.includes("limit")) {
        toast.error("Anda telah mencapai batas penarikan harian");
      } else if (errorMessage?.includes("validation")) {
        toast.error("Data yang dimasukkan tidak valid");
      } else {
        toast.error("Terjadi kesalahan saat memproses penarikan");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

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
      year: "numeric",
    });
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: {
        label: "Diproses",
        variant: "secondary" as const,
        icon: Clock,
      },
      completed: {
        label: "Selesai",
        variant: "default" as const,
        icon: CheckCircle,
      },
      failed: {
        label: "Gagal",
        variant: "destructive" as const,
        icon: AlertTriangle,
      },
    };

    const config = statusConfig[status as keyof typeof statusConfig];
    const Icon = config.icon;

    return (
      <Badge variant={config.variant} className="text-xs">
        <Icon className="w-3 h-3 mr-1" />
        {config.label}
      </Badge>
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-600">Memuat data wallet...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const availableBalance = wallet?.balance || 0;
  const pendingAmount = wallet?.pending_amount || 0;
  const isFormValid = form.formState.isValid && watchAmount > 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <Link
                href="/dashboard"
                className="flex items-center text-gray-600 hover:text-gray-900 transition-colors group"
              >
                <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
                <span className="font-medium">Dashboard</span>
              </Link>
              <div className="w-px h-6 bg-gray-300" />
              <h1 className="text-lg font-semibold text-gray-900">
                Tarik Dana
              </h1>
            </div>

            <Badge variant="outline" className="hidden sm:flex">
              <Wallet className="w-3 h-3 mr-1" />
              Saldo: {formatCurrency(availableBalance)}
            </Badge>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Form */}
          <div className="lg:col-span-2">
            <Card className="shadow-sm border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader className="border-b border-gray-100">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <DollarSign className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <CardTitle className="text-xl">
                      Formulir Penarikan
                    </CardTitle>
                    <CardDescription>
                      Tarik dana dari saldo kreator Anda ke rekening bank
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="p-6">
                {/* Balance Info */}
                <div className="mb-8 p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg border border-green-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">
                      Saldo Tersedia
                    </span>
                    <span className="text-2xl font-bold text-green-600">
                      {formatCurrency(availableBalance)}
                    </span>
                  </div>
                  {pendingAmount > 0 && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Sedang diproses</span>
                      <span className="text-orange-600 font-medium">
                        {formatCurrency(pendingAmount)}
                      </span>
                    </div>
                  )}
                </div>

                {/* Minimum Balance Alert */}
                {availableBalance < 50000 && (
                  <Alert className="mb-6 border-orange-200 bg-orange-50">
                    <AlertTriangle className="h-4 w-4 text-orange-600" />
                    <AlertTitle className="text-orange-800">
                      Saldo Minimum
                    </AlertTitle>
                    <AlertDescription className="text-orange-700">
                      Minimal saldo Rp 50.000 untuk melakukan penarikan. Saldo
                      Anda saat ini {formatCurrency(availableBalance)}.
                    </AlertDescription>
                  </Alert>
                )}

                <Form {...form}>
                  <form
                    onSubmit={form.handleSubmit(onSubmit)}
                    className="space-y-6"
                  >
                    {/* Amount Field */}
                    <FormField
                      control={form.control}
                      name="amount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-base font-medium">
                            Jumlah Penarikan
                            <span className="text-red-500 ml-1">*</span>
                          </FormLabel>
                          <FormControl>
                            <div className="relative">
                              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                                Rp
                              </div>
                              <Input
                                type="number"
                                placeholder="50000"
                                className="pl-10 text-lg"
                                min="50000"
                                max="50000000"
                                {...field}
                              />
                            </div>
                          </FormControl>
                          <FormDescription>
                            Minimal Rp 50.000 - Maksimal Rp 50.000.000 per
                            transaksi
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Bank Selection */}
                    <FormField
                      control={form.control}
                      name="bank_code"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-base font-medium flex items-center">
                            <Building2 className="w-4 h-4 mr-2" />
                            Bank Tujuan
                            <span className="text-red-500 ml-1">*</span>
                          </FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            value={field.value}
                          >
                            <FormControl>
                              <SelectTrigger className="h-12">
                                <SelectValue placeholder="Pilih bank tujuan penarikan" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {bankOptions.map((bank) => (
                                <SelectItem key={bank.code} value={bank.code}>
                                  <div className="flex items-center space-x-3">
                                    <span className="text-lg">{bank.icon}</span>
                                    <span>{bank.name}</span>
                                  </div>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Account Details */}
                    <div className="grid sm:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="account_number"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-base font-medium flex items-center">
                              <CreditCard className="w-4 h-4 mr-2" />
                              Nomor Rekening
                              <span className="text-red-500 ml-1">*</span>
                            </FormLabel>
                            <FormControl>
                              <Input
                                placeholder="1234567890"
                                className="text-center tracking-wider text-lg font-mono"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="account_name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-base font-medium flex items-center">
                              <User className="w-4 h-4 mr-2" />
                              Nama Pemilik Rekening
                              <span className="text-red-500 ml-1">*</span>
                            </FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Nama sesuai buku tabungan"
                                className="uppercase"
                                {...field}
                                onChange={(e) =>
                                  field.onChange(e.target.value.toUpperCase())
                                }
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    {/* Fee Calculation */}
                    {watchAmount > 0 && (
                      <div className="p-4 bg-gray-50 rounded-lg space-y-2">
                        <h4 className="font-medium text-gray-900">
                          Rincian Penarikan
                        </h4>
                        <div className="space-y-1 text-sm">
                          <div className="flex justify-between">
                            <span className="text-gray-600">
                              Jumlah penarikan
                            </span>
                            <span>{formatCurrency(watchAmount)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">
                              Biaya admin (2.5% + Rp 2.500)
                            </span>
                            <span className="text-red-600">
                              -{formatCurrency(calculateFee(watchAmount))}
                            </span>
                          </div>
                          <Separator />
                          <div className="flex justify-between font-medium">
                            <span>Jumlah diterima</span>
                            <span className="text-green-600">
                              {formatCurrency(netAmount)}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Submit Button */}
                    <div className="flex justify-end pt-6 border-t border-gray-100">
                      <Button
                        type="submit"
                        disabled={
                          isSubmitting ||
                          !isFormValid ||
                          availableBalance < 50000
                        }
                        size="lg"
                        className="bg-green-600 hover:bg-green-700 text-white px-8"
                      >
                        {isSubmitting ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                            Memproses...
                          </>
                        ) : (
                          <>
                            <Send className="w-4 h-4 mr-2" />
                            Kirim Permintaan
                          </>
                        )}
                      </Button>
                    </div>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              {/* Recent Payouts */}
              {recentPayouts.length > 0 && (
                <Card className="shadow-sm border-0 bg-white/80 backdrop-blur-sm">
                  <CardHeader className="pb-4">
                    <CardTitle className="text-lg">Riwayat Penarikan</CardTitle>
                    <CardDescription>3 penarikan terakhir Anda</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {recentPayouts.map((payout) => (
                      <div
                        key={payout.id}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                      >
                        <div>
                          <div className="font-medium text-sm">
                            {formatCurrency(payout.amount)}
                          </div>
                          <div className="text-xs text-gray-600">
                            {payout.bank_name} • {formatDate(payout.created_at)}
                          </div>
                        </div>
                        {getStatusBadge(payout.status)}
                      </div>
                    ))}
                    <Link
                      href="/dashboard/payouts"
                      className="block text-center text-sm text-blue-600 hover:text-blue-800 mt-4"
                    >
                      Lihat semua riwayat →
                    </Link>
                  </CardContent>
                </Card>
              )}

              {/* Information Card */}
              <Card className="shadow-sm border-0 bg-white/80 backdrop-blur-sm">
                <CardContent className="p-6">
                  <div className="text-center space-y-4">
                    <h4 className="font-medium text-sm">Informasi Penarikan</h4>
                    <div className="text-xs text-gray-600 space-y-2 text-left">
                      <div className="flex items-start space-x-2">
                        <Clock className="w-3 h-3 mt-0.5 text-blue-500" />
                        <span>Proses 1-3 hari kerja</span>
                      </div>
                      <div className="flex items-start space-x-2">
                        <DollarSign className="w-3 h-3 mt-0.5 text-green-500" />
                        <span>Minimal penarikan Rp 50.000</span>
                      </div>
                      <div className="flex items-start space-x-2">
                        <Building2 className="w-3 h-3 mt-0.5 text-purple-500" />
                        <span>Tersedia untuk bank lokal Indonesia</span>
                      </div>
                      <div className="flex items-start space-x-2">
                        <AlertTriangle className="w-3 h-3 mt-0.5 text-orange-500" />
                        <span>Biaya admin 2.5% + Rp 2.500</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
