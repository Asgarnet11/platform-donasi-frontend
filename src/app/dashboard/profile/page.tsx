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
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  User,
  Globe,
  Twitter,
  Youtube,
  ImageIcon,
  CheckCircle,
  AlertCircle,
  Save,
} from "lucide-react";
import { cn } from "@/lib/utils";

const profileFormSchema = z.object({
  display_name: z
    .string()
    .min(3, { message: "Nama tampilan minimal 3 karakter" })
    .max(30, { message: "Nama tampilan maksimal 30 karakter" })
    .regex(/^[a-zA-Z0-9_-]+$/, {
      message:
        "Hanya boleh menggunakan huruf, angka, tanda hubung dan garis bawah",
    }),
  description: z
    .string()
    .max(300, { message: "Deskripsi maksimal 300 karakter" })
    .optional(),
  banner_image_url: z
    .string()
    .url({ message: "Format URL gambar tidak valid" })
    .optional()
    .or(z.literal("")),
  twitter_url: z
    .string()
    .refine(
      (val) => !val || val.includes("twitter.com") || val.includes("x.com"),
      { message: "Harus berupa URL Twitter/X yang valid" }
    )
    .optional()
    .or(z.literal("")),
  youtube_url: z
    .string()
    .refine(
      (val) => !val || val.includes("youtube.com") || val.includes("youtu.be"),
      { message: "Harus berupa URL YouTube yang valid" }
    )
    .optional()
    .or(z.literal("")),
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;

export default function ProfilePage() {
  const router = useRouter();
  const { user, setUser, token } = useUserStore();
  const [isLoading, setIsLoading] = useState(false);
  const [isPageLoading, setIsPageLoading] = useState(true);
  const [previewUrl, setPreviewUrl] = useState("");

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    mode: "onChange",
  });

  const watchDisplayName = form.watch("display_name");
  const watchDescription = form.watch("description");

  useEffect(() => {
    if (user) {
      const socialLinks = user.social_links || {};

      form.reset({
        display_name: user.display_name || "",
        description: user.description || "",
        banner_image_url: user.banner_image_url || "",
        twitter_url: socialLinks.twitter || "",
        youtube_url: socialLinks.youtube || "",
      });

      setPreviewUrl(
        `${window.location.origin}/${user.display_name || "nama-anda"}`
      );
      setIsPageLoading(false);
    } else {
      const timer = setTimeout(() => {
        if (!useUserStore.getState().user) {
          toast.error("Sesi telah berakhir, silakan login kembali");
          router.push("/login");
        }
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [user, form, router]);

  useEffect(() => {
    if (watchDisplayName) {
      setPreviewUrl(`${window.location.origin}/${watchDisplayName}`);
    }
  }, [watchDisplayName]);

  const validateImageUrl = async (url: string) => {
    if (!url) return true;

    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(true);
      img.onerror = () => resolve(false);
      img.src = url;
    });
  };

  async function onSubmit(values: ProfileFormValues) {
    setIsLoading(true);

    const toastId = toast.loading("Memvalidasi dan menyimpan perubahan...");

    try {
      if (values.banner_image_url) {
        const isValidImage = await validateImageUrl(values.banner_image_url);
        if (!isValidImage) {
          toast.dismiss(toastId);
          toast.error("URL gambar banner tidak dapat diakses");
          setIsLoading(false);
          return;
        }
      }

      const payload = {
        display_name: values.display_name,
        description: values.description,
        banner_image_url: values.banner_image_url,
        social_links: {
          twitter: values.twitter_url,
          youtube: values.youtube_url,
        },
      };

      const response = await api.put("/api/profile/me", payload);
      setUser(response.data.data, token!);

      toast.dismiss(toastId);
      toast.success("Profil berhasil diperbarui!");

      // Redirect to updated profile page
      setTimeout(() => {
        router.push(`/${values.display_name}`);
      }, 1500);
    } catch (err: any) {
      console.error("Profile update error:", err);
      toast.dismiss(toastId);

      const errorMessage = err.response?.data?.error;
      if (errorMessage?.includes("display_name")) {
        toast.error("Nama tampilan sudah digunakan, coba yang lain");
      } else if (errorMessage?.includes("validation")) {
        toast.error("Data yang dimasukkan tidak valid");
      } else {
        toast.error("Terjadi kesalahan saat menyimpan profil");
      }
    } finally {
      setIsLoading(false);
    }
  }

  if (isPageLoading) {
    return <ProfilePageSkeleton />;
  }

  const isFormValid = form.formState.isValid && watchDisplayName?.length >= 3;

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
                Edit Profil
              </h1>
            </div>

            <div className="flex items-center space-x-3">
              <Badge variant="secondary" className="hidden sm:flex">
                <User className="w-3 h-3 mr-1" />
                {user?.email}
              </Badge>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="shadow-sm border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader className="border-b border-gray-100">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <User className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <CardTitle className="text-xl">Informasi Profil</CardTitle>
                    <CardDescription>
                      Kelola tampilan publik profil kreator Anda
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="p-6">
                <Form {...form}>
                  <form
                    onSubmit={form.handleSubmit(onSubmit)}
                    className="space-y-8"
                  >
                    {/* Display Name Field */}
                    <FormField
                      control={form.control}
                      name="display_name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-base font-medium">
                            Nama Kreator
                            <span className="text-red-500 ml-1">*</span>
                          </FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Input
                                placeholder="nama-kreator-unik"
                                className="pr-10"
                                {...field}
                              />
                              {field.value && (
                                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                  {form.formState.errors.display_name ? (
                                    <AlertCircle className="w-4 h-4 text-red-500" />
                                  ) : field.value.length >= 3 ? (
                                    <CheckCircle className="w-4 h-4 text-green-500" />
                                  ) : null}
                                </div>
                              )}
                            </div>
                          </FormControl>
                          <FormDescription className="text-sm">
                            URL profil Anda akan menjadi:{" "}
                            <code className="bg-gray-100 px-2 py-1 rounded text-xs">
                              {previewUrl}
                            </code>
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Description Field */}
                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-base font-medium">
                            Deskripsi
                          </FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Ceritakan tentang konten yang Anda buat dan mengapa orang harus mendukung Anda..."
                              className="min-h-[120px] resize-none"
                              {...field}
                            />
                          </FormControl>
                          <div className="flex justify-between items-center">
                            <FormDescription>
                              Jelaskan kepada pengunjung tentang karya Anda
                            </FormDescription>
                            <span
                              className={cn(
                                "text-xs",
                                (watchDescription?.length || 0) > 250
                                  ? "text-orange-500"
                                  : "text-gray-400"
                              )}
                            >
                              {watchDescription?.length || 0}/300
                            </span>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Banner Image */}
                    <FormField
                      control={form.control}
                      name="banner_image_url"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-base font-medium flex items-center">
                            <ImageIcon className="w-4 h-4 mr-2" />
                            Gambar Banner
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder="https://example.com/banner-image.jpg"
                              {...field}
                            />
                          </FormControl>
                          <FormDescription>
                            Gambar yang akan ditampilkan di bagian atas profil
                            Anda (opsional)
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Social Media Links */}
                    <div className="space-y-4">
                      <Label className="text-base font-medium flex items-center">
                        <Globe className="w-4 h-4 mr-2" />
                        Tautan Media Sosial
                      </Label>

                      <div className="grid sm:grid-cols-2 gap-4 p-4 border border-gray-200 rounded-lg bg-gray-50/50">
                        <FormField
                          control={form.control}
                          name="twitter_url"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-sm flex items-center">
                                <Twitter className="w-4 h-4 mr-2" />
                                Twitter / X
                              </FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="https://x.com/username"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="youtube_url"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-sm flex items-center">
                                <Youtube className="w-4 h-4 mr-2" />
                                YouTube
                              </FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="https://youtube.com/@username"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>

                    {/* Submit Button */}
                    <div className="flex justify-end pt-6 border-t border-gray-100">
                      <Button
                        type="submit"
                        disabled={isLoading || !isFormValid}
                        size="lg"
                        className="bg-blue-600 hover:bg-blue-700 text-white px-8"
                      >
                        {isLoading ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                            Menyimpan...
                          </>
                        ) : (
                          <>
                            <Save className="w-4 h-4 mr-2" />
                            Simpan Perubahan
                          </>
                        )}
                      </Button>
                    </div>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </div>

          {/* Preview Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              <Card className="shadow-sm border-0 bg-white/80 backdrop-blur-sm">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg">Pratinjau Profil</CardTitle>
                  <CardDescription>
                    Begini tampilan profil Anda nanti
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="aspect-video bg-gradient-to-r from-blue-100 to-purple-100 rounded-lg flex items-center justify-center">
                    {form.watch("banner_image_url") ? (
                      <img
                        src={form.watch("banner_image_url")}
                        alt="Banner preview"
                        className="w-full h-full object-cover rounded-lg"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <ImageIcon className="w-8 h-8 text-gray-400" />
                    )}
                  </div>

                  <div className="space-y-2">
                    <h3 className="font-semibold text-lg">
                      {watchDisplayName || "Nama Kreator"}
                    </h3>
                    <p className="text-gray-600 text-sm">
                      {watchDescription ||
                        "Deskripsi profil akan tampil di sini..."}
                    </p>
                  </div>

                  {(form.watch("twitter_url") || form.watch("youtube_url")) && (
                    <div className="flex gap-2 pt-2">
                      {form.watch("twitter_url") && (
                        <Badge variant="secondary" className="text-xs">
                          <Twitter className="w-3 h-3 mr-1" />
                          Twitter
                        </Badge>
                      )}
                      {form.watch("youtube_url") && (
                        <Badge variant="secondary" className="text-xs">
                          <Youtube className="w-3 h-3 mr-1" />
                          YouTube
                        </Badge>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="shadow-sm border-0 bg-white/80 backdrop-blur-sm">
                <CardContent className="p-4">
                  <div className="text-center space-y-2">
                    <h4 className="font-medium text-sm">Tips Profil Menarik</h4>
                    <ul className="text-xs text-gray-600 space-y-1 text-left">
                      <li>• Gunakan nama yang mudah diingat</li>
                      <li>• Tulis deskripsi yang personal</li>
                      <li>• Tambahkan gambar banner berkualitas</li>
                      <li>• Sertakan link media sosial aktif</li>
                    </ul>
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

const ProfilePageSkeleton = () => (
  <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30">
    <div className="bg-white border-b border-gray-200">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-4">
            <Skeleton className="h-4 w-20" />
            <div className="w-px h-6 bg-gray-300" />
            <Skeleton className="h-5 w-24" />
          </div>
          <Skeleton className="h-6 w-32" />
        </div>
      </div>
    </div>

    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card className="shadow-sm border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader className="border-b border-gray-100">
              <div className="flex items-center space-x-3">
                <Skeleton className="w-10 h-10 rounded-lg" />
                <div className="space-y-2">
                  <Skeleton className="h-5 w-32" />
                  <Skeleton className="h-4 w-48" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6 space-y-8">
              <div className="space-y-2">
                <Skeleton className="h-5 w-24" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-4 w-64" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-5 w-20" />
                <Skeleton className="h-24 w-full" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-10 w-full" />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
              </div>
              <div className="flex justify-end pt-6 border-t">
                <Skeleton className="h-11 w-40" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-1">
          <Card className="shadow-sm border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <Skeleton className="h-5 w-28" />
              <Skeleton className="h-4 w-40" />
            </CardHeader>
            <CardContent className="space-y-4">
              <Skeleton className="aspect-video w-full rounded-lg" />
              <div className="space-y-2">
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-24" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  </div>
);
