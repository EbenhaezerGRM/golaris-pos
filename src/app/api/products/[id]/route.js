import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Product from '@/models/Product';
import { getServerSession } from "next-auth/next"
import { authOptions } from "../../auth/[...nextauth]/route"

// GET: Mendapatkan satu produk berdasarkan ID
export async function GET(request, { params }) {
    const session = await getServerSession(authOptions);
    if (!session) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    await dbConnect();
    try {
        const product = await Product.findOne({ _id: params.id, ownerId: session.user.id });
        if (!product) {
            return NextResponse.json({ message: "Product not found" }, { status: 404 });
        }
        return NextResponse.json(product, { status: 200 });
    } catch (error) {
        return NextResponse.json({ message: 'Error fetching product', error }, { status: 500 });
    }
}

// PUT: Mengupdate produk berdasarkan ID
export async function PUT(request, { params }) {
    const session = await getServerSession(authOptions);
    if (!session) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    await dbConnect();
    try {
        const body = await request.json();
        const updatedProduct = await Product.findOneAndUpdate(
            { _id: params.id, ownerId: session.user.id },
            body,
            { new: true, runValidators: true }
        );
        if (!updatedProduct) {
            return NextResponse.json({ message: "Product not found" }, { status: 404 });
        }
        return NextResponse.json(updatedProduct, { status: 200 });
    } catch (error) {
        return NextResponse.json({ message: 'Error updating product', error }, { status: 500 });
    }
}

// DELETE: Menghapus produk berdasarkan ID
export async function DELETE(request, context) {
    // 1. Ambil 'id' dari context.params
    const id = context.params.id;

    // 2. Cek sesi pengguna
    const session = await getServerSession(authOptions);
    if (!session) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    
    // 3. Otorisasi: Hanya 'admin' yang boleh menghapus produk
    if (session.user.role !== 'admin') {
        return NextResponse.json({ message: "Forbidden: Only admins can delete products" }, { status: 403 });
    }
    
    await dbConnect();

    try {
        // 4. Gunakan variabel 'id' yang sudah diekstrak
        const deletedProduct = await Product.findOneAndDelete({ 
            _id: id, 
            ownerId: session.user.id 
        });

        if (!deletedProduct) {
            return NextResponse.json({ message: "Product not found or you don't have permission to delete it" }, { status: 404 });
        }

        return NextResponse.json({ message: "Product deleted successfully" }, { status: 200 });

    } catch (error) {
        return NextResponse.json({ message: 'Error deleting product', error: error.message }, { status: 500 });
    }
}