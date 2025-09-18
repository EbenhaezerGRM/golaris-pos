'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import {
  Home,
  ShoppingCart,
  Package,
  BarChart3,
  LogOut,
  User
} from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function DashboardLayout({ children }) {
  const pathname = usePathname();
  const { data: session } = useSession();

  const navItems = [
    { href: '/dashboard/cashier', icon: ShoppingCart, label: 'Kasir' },
    { href: '/dashboard/products', icon: Package, label: 'Produk' },
    { href: '/dashboard/reports', icon: BarChart3, label: 'Laporan' },
  ];

  return (
    <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
      <div className="hidden border-r bg-muted/40 md:block">
        <div className="flex h-full max-h-screen flex-col gap-2">
          <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
            <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
              <Home className="h-6 w-6" />
              <span>GoLaris POS</span>
            </Link>
          </div>
          <div className="flex-1">
            <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
              {navItems.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary ${
                    pathname === item.href ? 'bg-muted text-primary' : ''
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="mt-auto p-4 border-t">
             <div className="flex items-center gap-2 mb-4">
                <User className="h-5 w-5" />
                <div>
                    <p className="text-sm font-medium">{session?.user?.name}</p>
                    <p className="text-xs text-muted-foreground">{session?.user?.email}</p>
                </div>
             </div>
            <Button variant="outline" className="w-full" onClick={() => signOut({ callbackUrl: '/login' })}>
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </div>
      <div className="flex flex-col">
        {/* Ini adalah tempat di mana konten halaman (children) akan ditampilkan */}
        <main className="flex flex-1 flex-col bg-muted/40">
          {children}
        </main>
      </div>
    </div>
  );
}