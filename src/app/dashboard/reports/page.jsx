'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react'
import { toast } from "sonner";;
import { FileDown } from 'lucide-react';

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);
}
const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short'});
}

export default function ReportsPage() {
    const { data: session } = useSession();
    
    // State
    const [reportData, setReportData] = useState({ salesData: [], totalSales: 0, totalTransactions: 0 });
    const [period, setPeriod] = useState('daily');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchReports = async () => {
            if (!session) return;
            setLoading(true);
            try {
                const res = await fetch(`/api/reports/sales?period=${period}`);
                if (!res.ok) throw new Error("Gagal mengambil data laporan");
                const data = await res.json();
                setReportData(data);
            } catch (error) {
                toast.error("Error!", {description: error.message,});
            } finally {
                setLoading(false);
            }
        };
        fetchReports();
    }, [period, session]);

    const handleDownload = () => {
        // Kita cukup mengarahkan browser ke URL API, 
        // browser akan otomatis menangani unduhan karena header yang kita set di backend.
        window.location.href = `/api/reports/download?period=${period}`;
    };

    return (
        <>
            <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
                <div className="flex items-center">
                    <h1 className="text-lg font-semibold md:text-2xl">Laporan Penjualan</h1>
                    <div className="ml-auto flex items-center gap-2">
                         <Select onValueChange={setPeriod} defaultValue={period}>
                            <SelectTrigger className="w-[180px]">
                                <SelectValue placeholder="Pilih Periode" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="daily">Harian</SelectItem>
                                <SelectItem value="weekly">Mingguan</SelectItem>
                                <SelectItem value="monthly">Bulanan</SelectItem>
                            </SelectContent>
                        </Select>
                        <Button size="sm" className="h-8 gap-1" onClick={handleDownload} disabled={loading || reportData.salesData.length === 0}>
                            <FileDown className="h-3.5 w-3.5" />
                            <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                                Unduh
                            </span>
                        </Button>
                    </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-3">
                    <Card>
                        <CardHeader>
                            <CardTitle>Total Pendapatan</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{formatCurrency(reportData.totalSales)}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle>Total Transaksi</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{reportData.totalTransactions}</div>
                        </CardContent>
                    </Card>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Detail Transaksi</CardTitle>
                        <CardDescription>
                            Daftar semua transaksi pada periode yang dipilih.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Waktu</TableHead>
                                    <TableHead>Jumlah Item</TableHead>
                                    <TableHead className="text-right">Total Bayar</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loading ? (
                                    <TableRow><TableCell colSpan="3" className="text-center">Memuat data...</TableCell></TableRow>
                                ) : reportData.salesData.length > 0 ? (
                                    reportData.salesData.map((trx) => (
                                        <TableRow key={trx._id}>
                                            <TableCell>{formatDate(trx.createdAt)}</TableCell>
                                            <TableCell>{trx.items.length}</TableCell>
                                            <TableCell className="text-right">{formatCurrency(trx.totalAmount)}</TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow><TableCell colSpan="3" className="text-center">Tidak ada transaksi pada periode ini.</TableCell></TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </main>
        </>
    );
}