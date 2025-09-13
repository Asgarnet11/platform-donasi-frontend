"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { useRouter } from "next/navigation";
import { useUserStore } from "@/stores/useUserStore";
import toast from "react-hot-toast";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface Payout {
  id: string;
  creator_id: string;
  amount: number;
  status: string;
  destination_bank_code: string;
  destination_account_number: string;
  destination_account_holder_name: string;
  created_at: string;
}

export default function AdminPayoutsPage() {
  const router = useRouter();
  const { user } = useUserStore();
  const [pendingPayouts, setPendingPayouts] = useState<Payout[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    // Proteksi Rute: Hanya untuk admin
    if (!user || user.role !== "admin") {
      router.push("/login");
      return;
    }

    async function fetchPendingPayouts() {
      try {
        const response = await api.get("/admin/payouts/pending");
        setPendingPayouts(response.data.data || response.data);
      } catch (error) {
        console.error("Gagal mengambil data payout:", error);
        toast.error("Gagal mengambil data payout.");
      } finally {
        setIsLoading(false);
      }
    }

    fetchPendingPayouts();
  }, [user, router]);

  const handleApprove = async (payoutId: string) => {
    setProcessingId(payoutId);
    toast.loading(`Menyetujui payout ${payoutId}...`);

    try {
      await api.post(`/admin/payouts/${payoutId}/approve`);
      toast.dismiss();
      toast.success("Payout berhasil disetujui!");
      // Hapus item dari daftar UI untuk update instan
      setPendingPayouts((prev) => prev.filter((p) => p.id !== payoutId));
    } catch (error: any) {
      toast.dismiss();
      toast.error(error.response?.data?.error || "Gagal menyetujui payout.");
      console.error("Gagal menyetujui payout:", error);
    } finally {
      setProcessingId(null);
    }
  };

  if (isLoading) return <div className="p-8">Memuat permintaan payout...</div>;
  if (!user || user.role !== "admin") return null; // Mencegah flash content sebelum redirect

  return (
    <div className="p-4 md:p-8">
      <Card>
        <CardHeader>
          <CardTitle>Permintaan Payout Tertunda</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tanggal</TableHead>
                <TableHead>Creator ID</TableHead>
                <TableHead>Jumlah</TableHead>
                <TableHead>Tujuan</TableHead>
                <TableHead>Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pendingPayouts.length > 0 ? (
                pendingPayouts.map((payout) => (
                  <TableRow key={payout.id}>
                    <TableCell>
                      {new Date(payout.created_at).toLocaleDateString("id-ID")}
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {payout.creator_id}
                    </TableCell>
                    <TableCell className="font-medium">
                      {new Intl.NumberFormat("id-ID", {
                        style: "currency",
                        currency: "IDR",
                      }).format(payout.amount)}
                    </TableCell>
                    <TableCell>
                      {payout.destination_bank_code} -{" "}
                      {payout.destination_account_number} (
                      {payout.destination_account_holder_name})
                    </TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        onClick={() => handleApprove(payout.id)}
                        disabled={processingId === payout.id}
                      >
                        {processingId === payout.id
                          ? "Memproses..."
                          : "Approve"}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center h-24">
                    Tidak ada permintaan payout yang tertunda.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
