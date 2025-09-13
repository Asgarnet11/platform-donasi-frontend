"use client";

import { useEffect, useState, useMemo } from "react";
import api from "@/lib/api";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Search, Users, Filter } from "lucide-react";

interface Creator {
  id: string;
  display_name: string;
  description: string;
  profile_picture_url: string;
  followers_count?: number;
  category?: string;
}

function CreatorCard({ creator }: { creator: Creator }) {
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((word) => word.charAt(0))
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const formatFollowerCount = (count?: number) => {
    if (!count) return null;
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
    if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
    return count.toString();
  };

  return (
    <Link href={`/${creator.display_name}`}>
      <Card className="group relative overflow-hidden border-0 bg-gradient-to-br from-slate-50 to-slate-100/50 hover:from-blue-50 hover:to-indigo-50/50 transition-all duration-500 hover:shadow-xl hover:-translate-y-1">
        <div className="absolute inset-0 bg-gradient-to-br from-transparent via-white/40 to-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

        <CardHeader className="relative flex flex-col items-center text-center space-y-4 pb-2">
          <div className="relative">
            <Avatar className="w-16 h-16 ring-2 ring-white shadow-lg group-hover:ring-blue-200 transition-all duration-300">
              <AvatarImage
                src={creator.profile_picture_url}
                alt={creator.display_name}
                className="object-cover"
              />
              <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white font-semibold">
                {getInitials(creator.display_name)}
              </AvatarFallback>
            </Avatar>
            <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-white" />
          </div>

          <div className="space-y-1">
            <CardTitle className="text-lg font-semibold text-slate-800 group-hover:text-blue-900 transition-colors duration-300">
              {creator.display_name}
            </CardTitle>
            {creator.followers_count && (
              <div className="flex items-center justify-center gap-1 text-xs text-slate-500">
                <Users className="w-3 h-3" />
                <span>
                  {formatFollowerCount(creator.followers_count)} pengikut
                </span>
              </div>
            )}
          </div>
        </CardHeader>

        <CardContent className="relative space-y-3 pt-0">
          {creator.category && (
            <div className="flex justify-center">
              <Badge
                variant="secondary"
                className="text-xs bg-blue-100 text-blue-800 hover:bg-blue-200"
              >
                {creator.category}
              </Badge>
            </div>
          )}

          <CardDescription className="text-center text-sm text-slate-600 line-clamp-2 leading-relaxed">
            {creator.description ||
              "Bergabunglah untuk melihat konten eksklusif dari kreator ini."}
          </CardDescription>
        </CardContent>
      </Card>
    </Link>
  );
}

function LoadingSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {Array.from({ length: 8 }).map((_, i) => (
        <Card
          key={i}
          className="border-0 bg-gradient-to-br from-slate-50 to-slate-100/50"
        >
          <CardHeader className="flex flex-col items-center space-y-4">
            <Skeleton className="w-16 h-16 rounded-full" />
            <div className="space-y-2 text-center">
              <Skeleton className="h-5 w-24 mx-auto" />
              <Skeleton className="h-3 w-20 mx-auto" />
            </div>
          </CardHeader>
          <CardContent className="space-y-3 pt-0">
            <Skeleton className="h-5 w-16 mx-auto rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-3/4 mx-auto" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function EmptyState({ searchTerm }: { searchTerm: string }) {
  return (
    <div className="col-span-full flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
        <Search className="w-8 h-8 text-slate-400" />
      </div>
      <h3 className="text-xl font-semibold text-slate-800 mb-2">
        {searchTerm ? "Tidak ada hasil ditemukan" : "Belum ada kreator"}
      </h3>
      <p className="text-slate-600 max-w-sm">
        {searchTerm
          ? `Coba kata kunci lain untuk menemukan kreator yang Anda cari.`
          : `Kreator akan muncul di sini setelah bergabung dengan platform.`}
      </p>
    </div>
  );
}

export default function ExplorePage() {
  const [creators, setCreators] = useState<Creator[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState<string | null>(null);

  const filteredCreators = useMemo(() => {
    if (!searchTerm.trim()) return creators;

    const searchLower = searchTerm.toLowerCase();
    return creators.filter(
      (creator) =>
        creator.display_name.toLowerCase().includes(searchLower) ||
        creator.description?.toLowerCase().includes(searchLower) ||
        creator.category?.toLowerCase().includes(searchLower)
    );
  }, [searchTerm, creators]);

  useEffect(() => {
    let mounted = true;

    async function fetchCreators() {
      try {
        setError(null);
        const response = await api.get("/creators");
        const data = response.data.data || response.data;

        if (mounted) {
          setCreators(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        console.error("Failed to fetch creators:", error);
        if (mounted) {
          setError("Gagal memuat data kreator. Silakan coba lagi nanti.");
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    }

    fetchCreators();

    return () => {
      mounted = false;
    };
  }, []);

  if (error) {
    return (
      <div className="container mx-auto py-16 px-4 text-center">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4 mx-auto">
          <Filter className="w-8 h-8 text-red-500" />
        </div>
        <h2 className="text-2xl font-semibold text-slate-800 mb-2">
          Terjadi Kesalahan
        </h2>
        <p className="text-slate-600">{error}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20">
      <div className="container mx-auto py-12 px-4 max-w-7xl">
        {/* Header Section */}
        <div className="text-center mb-12 space-y-4">
          <div className="inline-block px-4 py-2 bg-blue-100 text-blue-800 rounded-full text-sm font-medium mb-4">
            Temukan Kreator Terbaik
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 leading-tight">
            Jelajahi Kreator
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
              Inspiratif
            </span>
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Temukan dan dukung berbagai kreator berbakat yang menghadirkan
            konten berkualitas dan inspiratif untuk Anda.
          </p>
        </div>

        {/* Search Section */}
        <div className="mb-12 max-w-md mx-auto">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <Input
              type="text"
              placeholder="Cari kreator, kategori, atau deskripsi..."
              className="pl-10 pr-4 py-3 w-full border-0 bg-white shadow-sm ring-1 ring-slate-200 focus:ring-2 focus:ring-blue-500 transition-all duration-200"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Results Count */}
        {!isLoading && (
          <div className="mb-6 flex justify-between items-center">
            <p className="text-sm text-slate-600">
              {searchTerm ? (
                <>
                  Menampilkan{" "}
                  <span className="font-semibold">
                    {filteredCreators.length}
                  </span>{" "}
                  hasil untuk "
                  <span className="font-semibold">{searchTerm}</span>"
                </>
              ) : (
                <>
                  <span className="font-semibold">{creators.length}</span>{" "}
                  kreator tersedia
                </>
              )}
            </p>
            {isUsingMockData && (
              <div className="flex items-center gap-2 px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-xs">
                <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse" />
                <span>Mode Demo</span>
              </div>
            )}
          </div>
        )}

        {/* Content Section */}
        {isLoading ? (
          <LoadingSkeleton />
        ) : filteredCreators.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredCreators.map((creator) => (
              <CreatorCard key={creator.id} creator={creator} />
            ))}
          </div>
        ) : (
          <EmptyState searchTerm={searchTerm} />
        )}
      </div>
    </div>
  );
}
