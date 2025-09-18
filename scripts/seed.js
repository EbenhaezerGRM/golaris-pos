// scripts/seed.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: './.env.local' }); // Muat variabel dari .env.local

// Skema User harus didefinisikan ulang di sini karena ini script terpisah
const UserSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['admin', 'cashier'], default: 'cashier' },
    subscription: {
        plan: { type: String, enum: ['basic', 'standard', 'premium'], default: 'basic' },
        maxDevices: { type: Number, default: 1 },
    }
}, { timestamps: true });

// Hash password sebelum menyimpan (ini duplikat dari model, tapi perlu untuk script ini)
UserSchema.pre('save', async function(next) {
    if (!this.isModified('password')) {
        return next();
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

const User = mongoose.models.User || mongoose.model('User', UserSchema);

const MONGODB_URI = process.env.MONGODB_URI;

async function seedAdmin() {
    if (!MONGODB_URI) {
        console.error("Error: MONGODB_URI tidak ditemukan di file .env.local");
        process.exit(1);
    }

    try {
        await mongoose.connect(MONGODB_URI);
        console.log("Berhasil terhubung ke MongoDB.");

        const adminEmail = "admin@golaris.com";

        // Cek apakah admin sudah ada
        const existingAdmin = await User.findOne({ email: adminEmail });
        if (existingAdmin) {
            console.log("Pengguna admin sudah ada di database.");
            return;
        }

        // Buat pengguna admin baru
        const adminUser = new User({
            name: "Admin GoLaris",
            email: adminEmail,
            password: "password123", // Password akan di-hash otomatis
            role: "admin",
            subscription: {
                plan: 'standard', // Beri paket bagus untuk admin
                maxDevices: 3,
            }
        });

        await adminUser.save();
        console.log("Pengguna admin berhasil dibuat!");
        console.log(`Email: ${adminEmail}`);
        console.log("Password: password123");

    } catch (error) {
        console.error("Terjadi error saat seeding:", error);
    } finally {
        await mongoose.disconnect();
        console.log("Koneksi MongoDB ditutup.");
    }
}

seedAdmin();