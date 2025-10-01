import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Product from '@/models/Product';
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../auth/[...nextauth]/route";
import { v2 as cloudinary } from 'cloudinary';

// Konfigurasi Cloudinary - Wajib ada di setiap file yang berinteraksi dengan Cloudinary
cloudinary.config({ 
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME, 
  api_key: process.env.CLOUDINARY_API_KEY, 
  api_secret: process.env.CLOUDINARY_API_SECRET 
});

/**
 * @desc    Get a single product by its ID
 * @route   GET /api/products/[id]
 * @access  Private
 */
export async function GET(request, context) {
    const session = await getServerSession(authOptions);
    if (!session) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = context.params;
    await dbConnect();

    try {
        const product = await Product.findOne({ _id: id, ownerId: session.user.id });
        if (!product) {
            return NextResponse.json({ message: "Product not found" }, { status: 404 });
        }
        return NextResponse.json(product, { status: 200 });
    } catch (error) {
        return NextResponse.json({ message: 'Error fetching product', error: error.message }, { status: 500 });
    }
}

/**
 * @desc    Update a product (including its image)
 * @route   PUT /api/products/[id]
 * @access  Private
 */
export async function PUT(request, context) {
    const session = await getServerSession(authOptions);
    if (!session) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = context.params;
    await dbConnect();

    try {
        const formData = await request.formData();
        const updateData = {};

        // Kumpulkan semua data teks dari form
        if (formData.has('name')) updateData.name = formData.get('name');
        if (formData.has('price')) updateData.price = formData.get('price');
        if (formData.has('stock')) updateData.stock = formData.get('stock');
        if (formData.has('sku')) updateData.sku = formData.get('sku');

        const existingProduct = await Product.findOne({ _id: id, ownerId: session.user.id });
        if (!existingProduct) {
            return NextResponse.json({ message: "Product not found" }, { status: 404 });
        }

        // Proses jika ada file gambar baru yang diunggah
        const imageFile = formData.get('image');
        if (imageFile && imageFile.size > 0) {
            const bytes = await imageFile.arrayBuffer();
            const buffer = Buffer.from(bytes);

            // Upload gambar baru ke Cloudinary
            const uploadResult = await new Promise((resolve, reject) => {
                cloudinary.uploader.upload_stream({ resource_type: 'image' }, (error, result) => {
                    if (error) reject(error);
                    resolve(result);
                }).end(buffer);
            });
            
            updateData.imageUrl = uploadResult.secure_url;

            // Jika ada gambar lama, hapus dari Cloudinary untuk menghemat ruang
            if (existingProduct.imageUrl) {
                const publicId = existingProduct.imageUrl.split('/').pop().split('.')[0];
                await cloudinary.uploader.destroy(publicId);
            }
        }

        // Update produk di database
        const updatedProduct = await Product.findByIdAndUpdate(id, updateData, { new: true });

        return NextResponse.json(updatedProduct, { status: 200 });

    } catch (error) {
        return NextResponse.json({ message: 'Error updating product', error: error.message }, { status: 500 });
    }
}

/**
 * @desc    Delete a product (including its image from cloud)
 * @route   DELETE /api/products/[id]
 * @access  Private (Admin only)
 */
export async function DELETE(request, context) {
    const session = await getServerSession(authOptions);
    if (!session) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    
    if (session.user.role !== 'admin') {
        return NextResponse.json({ message: "Forbidden: Only admins can delete products" }, { status: 403 });
    }
    
    const { id } = context.params;
    await dbConnect();

    try {
        // Cari dan hapus produk dari database
        const deletedProduct = await Product.findOneAndDelete({ 
            _id: id, 
            ownerId: session.user.id 
        });

        if (!deletedProduct) {
            return NextResponse.json({ message: "Product not found or you don't have permission to delete it" }, { status: 404 });
        }

        // Jika produk yang dihapus memiliki gambar, hapus juga dari Cloudinary
        if (deletedProduct.imageUrl) {
            const publicId = deletedProduct.imageUrl.split('/').pop().split('.')[0];
            await cloudinary.uploader.destroy(publicId);
        }

        return NextResponse.json({ message: "Product deleted successfully" }, { status: 200 });

    } catch (error) {
        return NextResponse.json({ message: 'Error deleting product', error: error.message }, { status: 500 });
    }
}