import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Product from '@/models/Product';
import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]/route";
import { v2 as cloudinary } from 'cloudinary';

// Konfigurasi Cloudinary
cloudinary.config({ 
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME, 
  api_key: process.env.CLOUDINARY_API_KEY, 
  api_secret: process.env.CLOUDINARY_API_SECRET 
});

/**
 * @desc    Get all products for the logged-in user
 * @route   GET /api/products
 * @access  Private
 */
export async function GET(request) {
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
 * @desc    Create a new product with an optional image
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
        const formData = await request.formData();
        const name = formData.get('name');
        const price = formData.get('price');
        const stock = formData.get('stock');
        const sku = formData.get('sku');
        const imageFile = formData.get('image');

        // Validasi SKU duplikat
        if (sku) {
            const existingProduct = await Product.findOne({ sku: sku, ownerId: session.user.id });
            if (existingProduct) {
                return NextResponse.json({ message: "SKU sudah terdaftar", productName: existingProduct.name }, { status: 409 });
            }
        }
        
        let imageUrl = '';
        if (imageFile && imageFile.size > 0) {
            const bytes = await imageFile.arrayBuffer();
            const buffer = Buffer.from(bytes);

            // Upload ke Cloudinary
            const uploadResult = await new Promise((resolve, reject) => {
                cloudinary.uploader.upload_stream({ resource_type: 'image' }, (error, result) => {
                    if (error) reject(error);
                    resolve(result);
                }).end(buffer);
            });
            imageUrl = uploadResult.secure_url;
        }

        const newProduct = new Product({ 
            name, price, stock, sku, imageUrl, 
            ownerId: session.user.id 
        });
        
        await newProduct.save();
        return NextResponse.json(newProduct, { status: 201 });

    } catch (error) {
        return NextResponse.json({ message: 'Error creating product', error: error.message }, { status: 500 });
    }
}