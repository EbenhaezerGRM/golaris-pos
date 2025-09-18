import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]/route";
import dbConnect from '@/lib/dbConnect';
import Transaction from '@/models/Transaction';
import Product from '@/models/Product';

// POST: Membuat transaksi baru
export async function POST(request) {
    const session = await getServerSession(authOptions);
    if (!session) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const dbSession = await mongoose.startSession();
    dbSession.startTransaction();

    try {
        await dbConnect();
        const body = await request.json();
        const { items, totalAmount, paymentMethod, paymentDetails } = body; // Ambil data baru

        if (!items || items.length === 0 || !totalAmount) {
            throw new Error("Data transaksi tidak valid.");
        }
        
        const ownerId = session.user.id; // Asumsi yang login adalah pemilik atau kasir dari pemilik tsb

        // 1. Buat dokumen transaksi baru
        const newTransaction = new Transaction({
            items: items.map(item => ({
                productId: item._id,
                name: item.name,
                price: item.price,
                quantity: item.quantity,
            })),
            totalAmount,
            paymentMethod,
            paymentDetails,
            cashierId: session.user.id,
            ownerId: ownerId, 
        });

        await newTransaction.save({ session: dbSession });

        // 2. Kurangi stok setiap produk yang terjual
        for (const item of items) {
            const product = await Product.findById(item._id).session(dbSession);
            if (!product || product.stock < item.quantity) {
                // Batalkan transaksi jika stok tidak cukup
                throw new Error(`Stok tidak mencukupi untuk produk: ${item.name}`);
            }

            await Product.updateOne(
                { _id: item._id },
                { $inc: { stock: -item.quantity } },
                { session: dbSession }
            );
        }

        // Jika semua berhasil, commit transaksi ke database
        await dbSession.commitTransaction();
        
        return NextResponse.json(newTransaction, { status: 201 });

    } catch (error) {
        // Jika ada error di tengah jalan, batalkan semua perubahan
        await dbSession.abortTransaction();
        return NextResponse.json({ message: 'Gagal membuat transaksi', error: error.message }, { status: 500 });
    } finally {
        // Selalu akhiri sesi database
        dbSession.endSession();
    }
}