import { NextResponse } from 'next/server';
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../auth/[...nextauth]/route";
import dbConnect from '@/lib/dbConnect';
import Transaction from '@/models/Transaction';
import { startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from 'date-fns';
import Papa from 'papaparse'; // Import papaparse

// Fungsi untuk format tanggal menjadi YYYY-MM-DD HH:MM:SS
const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('id-ID', {
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit'
    }).replace(/\./g, ':');
};


export async function GET(request) {
    const session = await getServerSession(authOptions);
    if (!session) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    // Mengambil parameter periode dari URL (daily, weekly, monthly)
    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || 'daily';

    let startDate, endDate;
    const now = new Date();

    if (period === 'daily') {
        startDate = startOfDay(now);
        endDate = endOfDay(now);
    } else if (period === 'weekly') {
        startDate = startOfWeek(now);
        endDate = endOfWeek(now);
    } else {
        startDate = startOfMonth(now);
        endDate = endOfMonth(now);
    }

    await dbConnect();

    try {
        // 1. Ambil data transaksi dari database seperti biasa
        const salesData = await Transaction.find({
            ownerId: session.user.id,
            createdAt: { $gte: startDate, $lte: endDate }
        }).sort({ createdAt: -1 });

        // 2. Siapkan data untuk CSV
        const csvData = salesData.map(trx => ({
            "Tanggal Transaksi": formatDate(trx.createdAt),
            "ID Transaksi": trx._id.toString(),
            "Jumlah Item": trx.items.reduce((sum, item) => sum + item.quantity, 0),
            "Total Pembayaran": trx.totalAmount,
            "Metode Pembayaran": trx.paymentMethod,
            "ID Kasir": trx.cashierId.toString(),
        }));

        // 3. Ubah data JSON ke string CSV menggunakan PapaParse
        const csvString = Papa.unparse(csvData);

        // 4. Siapkan Headers untuk memberitahu browser agar mengunduh file
        const headers = new Headers();
        headers.set('Content-Type', 'text/csv');
        headers.set('Content-Disposition', `attachment; filename="laporan-penjualan-${period}-${now.toISOString().split('T')[0]}.csv"`);

        // 5. Kembalikan respons dengan string CSV dan headers
        return new NextResponse(csvString, { status: 200, headers });

    } catch (error) {
        return NextResponse.json({ message: "Error generating report", error: error.message }, { status: 500 });
    }
}