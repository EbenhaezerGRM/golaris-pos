import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { BarChart, Package, Smartphone, Zap } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <main className="flex-1">
        <section className="w-full py-20 md:py-32 lg:py-40 bg-white">
          <div className="container mx-auto px-4 md:px-6 text-center">
            <div className="max-w-3xl mx-auto">
              <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl text-gray-900">
                Digitalisasi Bisnis Anda dengan GoLaris 🚀
              </h1>
              <p className="mt-4 text-lg text-gray-600 md:text-xl">
                Aplikasi kasir (POS) online sederhana, modern, dan terjangkau untuk UMKM, toko kelontong, kafe, laundry, dan barbershop.
              </p>
              <div className="mt-8">
                <Link href="/dashboard">
                  <Button size="lg">
                    Login ke Dashboard
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="w-full py-16 md:py-24 bg-gray-50">
          <div className="container mx-auto px-4 md:px-6">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl">Fitur Unggulan</h2>
              <p className="max-w-2xl mx-auto mt-2 text-gray-500">
                Semua yang Anda butuhkan untuk menjalankan bisnis dengan lebih efisien.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
              <div className="p-6 bg-white rounded-lg shadow-sm">
                <Zap className="h-8 w-8 text-blue-600 mb-4" />
                <h3 className="text-xl font-semibold mb-2">Transaksi Cepat</h3>
                <p className="text-gray-500">Antarmuka kasir yang intuitif mempercepat proses pembayaran dan mengurangi antrian.</p>
              </div>
              <div className="p-6 bg-white rounded-lg shadow-sm">
                <Package className="h-8 w-8 text-blue-600 mb-4" />
                <h3 className="text-xl font-semibold mb-2">Manajemen Produk</h3>
                <p className="text-gray-500">Tambah, edit, dan kelola stok produk Anda dengan mudah, lengkap dengan gambar.</p>
              </div>
              <div className="p-6 bg-white rounded-lg shadow-sm">
                <BarChart className="h-8 w-8 text-blue-600 mb-4" />
                <h3 className="text-xl font-semibold mb-2">Laporan Otomatis</h3>
                <p className="text-gray-500">Dapatkan laporan penjualan harian, mingguan, atau bulanan untuk analisis bisnis.</p>
              </div>
              <div className="p-6 bg-white rounded-lg shadow-sm">
                <Smartphone className="h-8 w-8 text-blue-600 mb-4" />
                <h3 className="text-xl font-semibold mb-2">Akses Dari Mana Saja</h3>
                <p className="text-gray-500">Berbasis web, GoLaris bisa diakses dari PC, tablet, atau HP tanpa perlu instalasi.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="w-full py-16 md:py-24 bg-white">
          <div className="container mx-auto px-4 md:px-6">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl">Harga yang Terjangkau</h2>
              <p className="max-w-2xl mx-auto mt-2 text-gray-500">
                Pilih paket yang sesuai dengan skala bisnis Anda.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 max-w-4xl mx-auto">
              <div className="border rounded-lg p-8 flex flex-col">
                <h3 className="text-2xl font-bold mb-2">Basic</h3>
                <p className="text-4xl font-bold mb-4">Rp150rb<span className="text-lg font-normal text-gray-500">/bulan</span></p>
                <ul className="space-y-2 text-gray-600 mb-8 flex-grow">
                  <li>✓ 1 Akun Perangkat/Komputer</li>
                  <li>✓ Transaksi & Produk Tanpa Batas</li>
                  <li>✓ Laporan Penjualan</li>
                </ul>
                <Link href="/login" className="w-full">
                  <Button variant="outline" className="w-full">Pilih Paket</Button>
                </Link>
              </div>
              <div className="border border-blue-600 rounded-lg p-8 flex flex-col relative">
                <div className="absolute top-0 -translate-y-1/2 bg-blue-600 text-white px-3 py-1 text-sm font-semibold rounded-full">Paling Populer</div>
                <h3 className="text-2xl font-bold mb-2">Standard</h3>
                <p className="text-4xl font-bold mb-4">Rp300rb<span className="text-lg font-normal text-gray-500">/bulan</span></p>
                <ul className="space-y-2 text-gray-600 mb-8 flex-grow">
                  <li>✓ Semua fitur di paket Basic</li>
                  <li>✓ Hingga 3 Akun Perangkat/Komputer</li>
                  <li>✓ Manajemen Karyawan (Segera Hadir)</li>
                </ul>
                <Link href="/login" className="w-full">
                  <Button className="w-full">Pilih Paket</Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-gray-100 border-t">
        <div className="container mx-auto py-6 px-4 md:px-6 text-center text-gray-500">
          <p>&copy; {new Date().getFullYear()} GoLaris. Semua Hak Cipta Dilindungi.</p>
        </div>
      </footer>
    </div>
  );
}