'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { FileDown, Eye } from 'lucide-react'; 
import { toast } from "sonner";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"; 

const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);
}
const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short'});
}

export default function ReportsPage() {
    const { data: session } = useSession();
    
    const [reportData, setReportData] = useState({ salesData: [], totalSales: 0, totalTransactions: 0 });
    const [period, setPeriod] = useState('daily');
    const [loading, setLoading] = useState(true);

    const [selectedTransaction, setSelectedTransaction] = useState(null);
    const [isDetailOpen, setIsDetailOpen] = useState(false);

    useEffect(() => {
        const fetchReports = async () => {
            if (!session) return;
            setLoading(true);
            try {
                const res = await fetch(`/api/reports/sales?period=${period}`);
                if (!res.ok) throw new Error("Gagal mengambil data laporan");
                setReportData(await res.json());
            } catch (error) {
                toast.error("Error!", { description: error.message });
            } finally {
                setLoading(false);
            }
        };
        fetchReports();
    }, [period, session]);

    const handleDownload = () => {
        window.location.href = `/api/reports/download?period=${period}`;
    };

    const handleViewDetails = (transaction) => {
        setSelectedTransaction(transaction);
        setIsDetailOpen(true);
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
                        <CardHeader><CardTitle>Total Pendapatan</CardTitle></CardHeader>
                        <CardContent><div className="text-2xl font-bold">{formatCurrency(reportData.totalSales)}</div></CardContent>
                    </Card>
                    <Card>
                        <CardHeader><CardTitle>Total Transaksi</CardTitle></CardHeader>
                        <CardContent><div className="text-2xl font-bold">{reportData.totalTransactions}</div></CardContent>
                    </Card>
                </div>


                <Card>
                    <CardHeader>
                        <CardTitle>Detail Transaksi</CardTitle>
                        <CardDescription>
                            Daftar semua transaksi pada periode yang dipilih. Klik baris untuk melihat detail item.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Waktu</TableHead>
                                    <TableHead>Metode Bayar</TableHead>
                                    <TableHead>Jumlah Item</TableHead>
                                    <TableHead className="text-right">Total Bayar</TableHead>
                                    <TableHead className="w-[50px] text-center">Aksi</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loading ? (
                                    <TableRow><TableCell colSpan={5} className="text-center">Memuat data...</TableCell></TableRow>
                                ) : reportData.salesData.length > 0 ? (
                                    reportData.salesData.map((trx) => (
                                        <TableRow key={trx._id} className="cursor-pointer hover:bg-muted/50" onClick={() => handleViewDetails(trx)}>
                                            <TableCell>{formatDate(trx.createdAt)}</TableCell>
                                            <TableCell className="capitalize">{trx.paymentMethod}</TableCell>
                                            <TableCell>{trx.items.reduce((sum, item) => sum + item.quantity, 0)}</TableCell>
                                            <TableCell className="text-right">{formatCurrency(trx.totalAmount)}</TableCell>
                                            <TableCell className="text-center">
                                                <Button variant="ghost" size="icon">
                                                    <Eye className="h-4 w-4" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow><TableCell colSpan={5} className="text-center">Tidak ada transaksi pada periode ini.</TableCell></TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </main>

            <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>Detail Transaksi</DialogTitle>
                        <DialogDescription>
                            ID: {selectedTransaction?._id} <br />
                            Waktu: {selectedTransaction ? formatDate(selectedTransaction.createdAt) : ''}
                        </DialogDescription>
                    </DialogHeader>
                    <div>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Nama Produk</TableHead>
                                    <TableHead className="text-center">Kuantitas</TableHead>
                                    <TableHead className="text-right">Harga Satuan</TableHead>
                                    <TableHead className="text-right">Subtotal</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {selectedTransaction?.items.map((item, index) => (
                                    <TableRow key={index}>
                                        <TableCell>{item.name}</TableCell>
                                        <TableCell className="text-center">{item.quantity}</TableCell>
                                        <TableCell className="text-right">{formatCurrency(item.price)}</TableCell>
                                        <TableCell className="text-right font-semibold">{formatCurrency(item.price * item.quantity)}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                    <div className="mt-4 text-right">
                        <p className="text-muted-foreground">Total Pembayaran</p>
                        <p className="text-2xl font-bold">{formatCurrency(selectedTransaction?.totalAmount || 0)}</p>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}