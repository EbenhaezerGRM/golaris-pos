import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Product from '@/models/Product';
import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]/route";

/**
 * @desc    Get all products for the logged-in user
 * @route   GET /api/products
 * @access  Private
 */
export async function GET() {
    const session = await getServerSession(authOptions);
    if (!session) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    try {
        const products = await Product.find({ ownerId: session.user.id });
        return NextResponse.json(products, { status: 200 });
    } catch (error) {
        return NextResponse.json({ message: 'Error fetching products', error: error.message }, { status: 500 });
    }
}

/**
 * @desc    Create a new product
 * @route   POST /api/products
 * @access  Private
 */
export async function POST(request) {
    const session = await getServerSession(authOptions);
    if (!session) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    
    await dbConnect();
    try {
        const body = await request.json();
        const { name, price, stock, sku } = body;

        // Validasi untuk mencegah duplikasi SKU sebelum menyimpan
        if (sku) { // Hanya periksa jika SKU diisi
            const existingProduct = await Product.findOne({ sku: sku, ownerId: session.user.id });
            
            if (existingProduct) {
                // Jika produk dengan SKU yang sama ditemukan, kirim error 409 (Conflict)
                return NextResponse.json(
                    { 
                        message: "SKU sudah terdaftar",
                        productName: existingProduct.name 
                    }, 
                    { status: 409 }
                );
            }
        }

        // Jika SKU unik atau tidak diisi, buat produk baru
        const newProduct = new Product({ 
            name, 
            price, 
            stock, 
            sku, 
            ownerId: session.user.id 
        });
        
        await newProduct.save();
        return NextResponse.json(newProduct, { status: 201 });

    } catch (error) {
        // Menangani error validasi dari Mongoose (misal: field 'name' kosong)
        if (error.name === 'ValidationError') {
            return NextResponse.json({ message: 'Validation Error', errors: error.errors }, { status: 400 });
        }
        // Menangani error umum lainnya
        return NextResponse.json({ message: 'Error creating product', error: error.message }, { status: 500 });
    }
}