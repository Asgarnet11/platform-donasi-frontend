"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import toast from "react-hot-toast";
import api from "@/lib/api";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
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
import { Textarea } from "@/components/ui/textarea";
import {
  Heart,
  DollarSign,
  MessageCircle,
  User,
  CreditCard,
  Gift,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";

const donationFormSchema = z.object({
  donor_name: z
    .string()
    .min(2, { message: "Nama minimal 2 karakter" })
    .max(50, { message: "Nama maksimal 50 karakter" })
    .regex(/^[a-zA-Z\s]+$/, { message: "Nama hanya boleh huruf dan spasi" }),
  amount: z.coerce
    .number({ invalid_type_error: "Masukkan nominal yang valid" })
    .min(10000, { message: "Donasi minimal Rp 10.000" })
    .max(10000000, { message: "Donasi maksimal Rp 10.000.000" }),
  message: z
    .string()
    .max(200, { message: "Pesan maksimal 200 karakter" })
    .optional(),
});

type DonationFormValues = z.infer<typeof donationFormSchema>;

const quickAmounts = [
  { amount: 10000, label: "10K" },
  { amount: 25000, label: "25K" },
  { amount: 50000, label: "50K" },
  { amount: 100000, label: "100K" },
  { amount: 250000, label: "250K" },
  { amount: 500000, label: "500K" },
];

export function DonationForm({
  creatorName,
  creatorDisplayName,
  creatorDescription,
}: {
  creatorName: string;
  creatorDisplayName?: string;
  creatorDescription?: string;
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedQuickAmount, setSelectedQuickAmount] = useState<number | null>(
    null
  );

  const form = useForm<DonationFormValues>({
    resolver: zodResolver(donationFormSchema),
    defaultValues: {
      donor_name: "",
      amount: 25000,
      message: "",
    },
    mode: "onChange",
  });

  const watchAmount = form.watch("amount");
  const watchMessage = form.watch("message");

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const handleQuickAmountSelect = (amount: number) => {
    form.setValue("amount", amount);
    setSelectedQuickAmount(amount);
  };

  async function onSubmit(values: DonationFormValues) {
    setIsSubmitting(true);

    const toastId = toast.loading("Membuat link pembayaran...", {
      duration: 0,
    });

    try {
      const response = await api.post(`/creators/${creatorName}/donate`, {
        ...values,
        // Add some metadata for better tracking
        source: "web_form",
        user_agent: navigator.userAgent,
      });

      toast.dismiss(toastId);
      toast.success("Mengarahkan ke halaman pembayaran...");

      // Small delay before redirect for better UX
      setTimeout(() => {
        window.location.href = response.data.payment_url;
      }, 1000);
    } catch (err: any) {
      console.error("Donation error:", err);
      toast.dismiss(toastId);

      const errorMessage = err.response?.data?.error;
      if (errorMessage?.includes("creator not found")) {
        toast.error("Kreator tidak ditemukan");
      } else if (errorMessage?.includes("amount")) {
        toast.error("Jumlah donasi tidak valid");
      } else if (errorMessage?.includes("payment")) {
        toast.error("Gagal membuat pembayaran, coba lagi");
      } else {
        toast.error("Terjadi kesalahan, silakan coba lagi");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  const isFormValid = form.formState.isValid && watchAmount >= 10000;

  return (
    <div className="w-full max-w-md mx-auto">
      <Card className="shadow-lg border-0 bg-white/95 backdrop-blur-sm">
        <CardHeader className="text-center space-y-4 pb-6">
          <div className="w-16 h-16 bg-gradient-to-r from-pink-100 to-red-100 rounded-full flex items-center justify-center mx-auto">
            <Heart className="w-8 h-8 text-red-500" />
          </div>

          <div>
            <CardTitle className="text-xl font-bold text-gray-900">
              Dukung {creatorDisplayName || creatorName}
            </CardTitle>
            {creatorDescription && (
              <p className="text-sm text-gray-600 mt-2 leading-relaxed">
                {creatorDescription.length > 80
                  ? `${creatorDescription.substring(0, 80)}...`
                  : creatorDescription}
              </p>
            )}
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Donor Name Field */}
              <FormField
                control={form.control}
                name="donor_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-base font-medium flex items-center">
                      <User className="w-4 h-4 mr-2" />
                      Nama Anda
                      <span className="text-red-500 ml-1">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Masukkan nama Anda"
                        className="h-12 text-base"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription className="text-xs">
                      Nama akan ditampilkan kepada kreator
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Quick Amount Selection */}
              <div className="space-y-3">
                <FormLabel className="text-base font-medium flex items-center">
                  <Gift className="w-4 h-4 mr-2" />
                  Pilih Jumlah Donasi
                </FormLabel>
                <div className="grid grid-cols-3 gap-2">
                  {quickAmounts.map((item) => (
                    <Button
                      key={item.amount}
                      type="button"
                      variant="outline"
                      size="sm"
                      className={cn(
                        "h-12 font-medium transition-all",
                        selectedQuickAmount === item.amount ||
                          watchAmount === item.amount
                          ? "bg-blue-50 border-blue-200 text-blue-700 ring-2 ring-blue-200"
                          : "hover:bg-gray-50"
                      )}
                      onClick={() => handleQuickAmountSelect(item.amount)}
                    >
                      <span className="text-xs text-gray-500">Rp</span>
                      <span className="ml-1">{item.label}</span>
                    </Button>
                  ))}
                </div>
              </div>

              {/* Amount Field */}
              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-base font-medium flex items-center">
                      <DollarSign className="w-4 h-4 mr-2" />
                      Atau Masukkan Jumlah Custom
                      <span className="text-red-500 ml-1">*</span>
                    </FormLabel>
                    <FormControl>
                      <div className="relative">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium">
                          Rp
                        </div>
                        <Input
                          type="number"
                          placeholder="25000"
                          className="h-12 pl-12 text-base font-medium"
                          min="10000"
                          max="10000000"
                          {...field}
                          onChange={(e) => {
                            field.onChange(e);
                            setSelectedQuickAmount(null);
                          }}
                        />
                      </div>
                    </FormControl>
                    <FormDescription className="text-xs">
                      Minimal Rp 10.000 - Maksimal Rp 10.000.000
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Amount Preview */}
              {watchAmount > 0 && (
                <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200">
                  <div className="text-center">
                    <p className="text-sm text-gray-600 mb-1">
                      Anda akan mendonasikan
                    </p>
                    <p className="text-2xl font-bold text-blue-600">
                      {formatCurrency(watchAmount)}
                    </p>
                  </div>
                </div>
              )}

              {/* Message Field */}
              <FormField
                control={form.control}
                name="message"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-base font-medium flex items-center">
                      <MessageCircle className="w-4 h-4 mr-2" />
                      Pesan untuk Kreator (Opsional)
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Tulis pesan dukungan atau ucapan terima kasih..."
                        className="min-h-[100px] resize-none text-base"
                        {...field}
                      />
                    </FormControl>
                    <div className="flex justify-between items-center">
                      <FormDescription className="text-xs">
                        Pesan akan dikirim bersama donasi Anda
                      </FormDescription>
                      <span
                        className={cn(
                          "text-xs",
                          (watchMessage?.length || 0) > 150
                            ? "text-orange-500"
                            : "text-gray-400"
                        )}
                      >
                        {watchMessage?.length || 0}/200
                      </span>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Separator />

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={isSubmitting || !isFormValid}
                size="lg"
                className="w-full h-12 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                    Memproses...
                  </>
                ) : (
                  <>
                    <CreditCard className="w-4 h-4 mr-2" />
                    Lanjut ke Pembayaran
                  </>
                )}
              </Button>

              {/* Security Note */}
              <div className="text-center">
                <div className="flex items-center justify-center space-x-2 text-xs text-gray-500">
                  <Zap className="w-3 h-3" />
                  <span>Pembayaran aman dengan enkripsi SSL</span>
                </div>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
