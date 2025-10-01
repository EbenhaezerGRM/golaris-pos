import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]/route";
import dbConnect from '@/lib/dbConnect';
import Transaction from '@/models/Transaction';
import Product from '@/models/Product';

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
        const { items, totalAmount, paymentMethod, paymentDetails } = body;

        if (!items || items.length === 0 || !totalAmount) {
            throw new Error("Data transaksi tidak valid.");
        }
        
        const ownerId = session.user.id; 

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

        for (const item of items) {
            const product = await Product.findById(item._id).session(dbSession);
            if (!product || product.stock < item.quantity) {
                throw new Error(`Stok tidak mencukupi untuk produk: ${item.name}`);
            }

            await Product.updateOne(
                { _id: item._id },
                { $inc: { stock: -item.quantity } },
                { session: dbSession }
            );
        }

        await dbSession.commitTransaction();
        
        return NextResponse.json(newTransaction, { status: 201 });

    } catch (error) {
        await dbSession.abortTransaction();
        return NextResponse.json({ message: 'Gagal membuat transaksi', error: error.message }, { status: 500 });
    } finally {
        dbSession.endSession();
    }
}