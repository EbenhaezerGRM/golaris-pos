import { redirect } from 'next/navigation';

export default function DashboardPage() {
  // Halaman ini tidak menampilkan apa-apa,
  // tugasnya hanya mengarahkan ke halaman kasir secara default.
  redirect('/dashboard/cashier');
}