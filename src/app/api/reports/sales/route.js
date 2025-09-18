import { NextResponse } from 'next/server';
import { getServerSession } from "next-auth/next"; // <-- Baris ini
import { authOptions } from "../../auth/[...nextauth]/route"; // <-- dan baris ini ditambahkan
import dbConnect from '@/lib/dbConnect';
import Transaction from '@/models/Transaction';
import { startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from 'date-fns';

export async function GET(request) {
    const session = await getServerSession(authOptions); // <-- Sekarang ini akan berfungsi
    if (!session) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    
    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || 'daily'; // 'daily', 'weekly', 'monthly'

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
        const salesData = await Transaction.find({
            ownerId: session.user.id,
            createdAt: { $gte: startDate, $lte: endDate }
        }).sort({ createdAt: -1 });

        // Anda bisa melakukan agregasi lebih lanjut di sini
        const totalSales = salesData.reduce((acc, curr) => acc + curr.totalAmount, 0);
        const totalTransactions = salesData.length;

        return NextResponse.json({ salesData, totalSales, totalTransactions }, { status: 200 });
    } catch (error) {
        return NextResponse.json({ message: "Error fetching reports", error }, { status: 500 });
    }
}