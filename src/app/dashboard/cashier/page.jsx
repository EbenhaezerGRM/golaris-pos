'use client';

import Image from 'next/image';
import { useState, useEffect, useMemo } from 'react';
import { Search, ShoppingCart, Plus, Minus, CreditCard, Image as ImageIcon } from 'lucide-react';
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);
}

const bankList = ["BCA", "Mandiri", "BNI", "BRI", "CIMB Niaga", "Lainnya"];

export default function CashierPage() {

    const [products, setProducts] = useState([]);
    const [cart, setCart] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loadingProducts, setLoadingProducts] = useState(true);
    const [isProcessing, setIsProcessing] = useState(false);
    const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState('cash');
    const [cashReceived, setCashReceived] = useState('');
    const [selectedBank, setSelectedBank] = useState('');
    const [cardNumber, setCardNumber] = useState('');
    
    useEffect(() => {
        const fetchProducts = async () => {
            setLoadingProducts(true);
            try {
                const res = await fetch('/api/products');
                if (!res.ok) throw new Error("Gagal memuat produk dari server.");
                setProducts(await res.json());
            } catch (error) {
                toast.error("Error Memuat Produk", { description: error.message });
            } finally {
                setLoadingProducts(false);
            }
        };
        fetchProducts();
    }, []);
    
    const filteredProducts = useMemo(() => products.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase())), [products, searchTerm]);
    const total = useMemo(() => cart.reduce((acc, item) => acc + (item.price * item.quantity), 0), [cart]);
    const change = useMemo(() => {
        const received = parseFloat(cashReceived);
        if (!isNaN(received) && received >= total) {
            return received - total;
        }
        return 0;
    }, [cashReceived, total]);

    const addToCart = (product) => {
        setCart(prevCart => {
            const existingItem = prevCart.find(item => item._id === product._id);
            if (existingItem) {
                return prevCart.map(item =>
                    item._id === product._id ? { ...item, quantity: item.quantity + 1 } : item
                );
            }
            return [...prevCart, { ...product, quantity: 1 }];
        });
    };
    
    const updateQuantity = (productId, amount) => {
        setCart(prevCart => {
            return prevCart.map(item =>
                item._id === productId ? { ...item, quantity: Math.max(1, item.quantity + amount) } : item
            ).filter(item => item.quantity > 0);
        });
    };

    const openPaymentDialog = () => {
        if (cart.length === 0) {
            toast.warning('Keranjang Kosong', { description: 'Tambahkan produk sebelum melakukan pembayaran.' });
            return;
        }
        setIsPaymentDialogOpen(true);
    };

    const handleCheckout = async () => {
        setIsProcessing(true);
        let paymentDetails = {};

        if (paymentMethod === 'cash') {
            if (!cashReceived || parseFloat(cashReceived) < total) {
                toast.error("Pembayaran Gagal", { description: "Uang tunai yang diterima kurang dari total belanja." });
                setIsProcessing(false);
                return;
            }
            paymentDetails = { cashReceived: parseFloat(cashReceived), change };
        } else { 
            if (!selectedBank || !cardNumber) {
                toast.error("Pembayaran Gagal", { description: "Harap pilih bank dan isi nomor kartu." });
                setIsProcessing(false);
                return;
            }

            paymentDetails = { bankName: selectedBank, cardNumberLast4: cardNumber.slice(-4) };
        }

        try {
            const res = await fetch('/api/transactions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ items: cart, totalAmount: total, paymentMethod, paymentDetails }),
            });

            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.error || "Transaksi gagal.");
            }

            toast.success("Transaksi Berhasil!", { description: paymentMethod === 'cash' ? `Kembalian: ${formatCurrency(change)}` : "Pembayaran kartu diterima." });
            setCart([]);
            setIsPaymentDialogOpen(false);
            setCashReceived('');
            setSelectedBank('');
            setCardNumber('');
        } catch (error) {
            toast.error("Error Transaksi", { description: error.message });
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <>
            <div className="h-screen bg-gray-50 flex flex-col">
                <header className="p-4 border-b bg-white text-xl font-bold">GoLaris Cashier</header>
                <div className="flex-1 grid md:grid-cols-3 gap-4 p-4 overflow-hidden">
                    <div className="md:col-span-2 flex flex-col h-full">
                        <Card className="flex-1 flex flex-col overflow-hidden">
                            <CardHeader>
                                <div className="relative">
                                    <Search className="absolute left-2.5 top-3 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        type="search"
                                        placeholder="Cari produk..."
                                        className="w-full pl-8"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                    />
                                </div>
                            </CardHeader>
                            <CardContent className="flex-1 overflow-hidden p-0">
                                <ScrollArea className="h-full">
                                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 p-4">
                                        {loadingProducts ? (
                                            <p className="col-span-full text-center text-muted-foreground">Memuat produk...</p>
                                        ) : (
                                            filteredProducts.map(product => (
                                                <Card key={product._id} className="cursor-pointer hover:shadow-lg transition-shadow flex flex-col" onClick={() => addToCart(product)}>
                                                    <CardContent className="p-2 flex-1 flex flex-col items-center justify-center text-center">
                                                        <div className="relative w-full aspect-square mb-2">
                                                            {product.imageUrl ? (
                                                                <img
                                                                    src={product.imageUrl}
                                                                    alt={product.name}
                                                                    // fill
                                                                    className="rounded-md object-cover"
                                                                    sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                                                                />
                                                            ) : (
                                                                <div className="w-full h-full bg-muted flex items-center justify-center rounded-md">
                                                                    <ImageIcon className="h-8 w-8 text-gray-400" />
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div className="font-semibold text-sm leading-tight">{product.name}</div>
                                                        <div className="text-xs text-muted-foreground">{formatCurrency(product.price)}</div>
                                                        <div className="text-xs text-gray-400">Stok: {product.stock}</div>
                                                    </CardContent>
                                                </Card>
                                            ))
                                        )}
                                    </div>
                                </ScrollArea>
                            </CardContent>
                        </Card>
                    </div>
                    <div className="md:col-span-1 flex flex-col h-full">
                        <Card className="flex-1 flex flex-col">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2"><ShoppingCart /> Keranjang</CardTitle>
                            </CardHeader>
                            <CardContent className="flex-1 overflow-hidden p-0">
                                <ScrollArea className="h-full">
                                    {cart.length === 0 ? (
                                        <div className="h-full flex items-center justify-center text-muted-foreground">Keranjang kosong</div>
                                    ) : (
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>Produk</TableHead>
                                                    <TableHead className="text-center w-[100px]">Qty</TableHead>
                                                    <TableHead className="text-right">Subtotal</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {cart.map(item => (
                                                    <TableRow key={item._id}>
                                                        <TableCell className="font-medium">{item.name}</TableCell>
                                                        <TableCell>
                                                            <div className="flex items-center justify-center gap-1">
                                                                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => updateQuantity(item._id, -1)}><Minus className="h-3 w-3" /></Button>
                                                                <span>{item.quantity}</span>
                                                                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => updateQuantity(item._id, 1)}><Plus className="h-3 w-3" /></Button>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="text-right">{formatCurrency(item.price * item.quantity)}</TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    )}
                                </ScrollArea>
                            </CardContent>
                            <div className="border-t p-4">
                                <div className="flex justify-between text-lg font-bold mb-4">
                                    <span>Total</span>
                                    <span>{formatCurrency(total)}</span>
                                </div>
                                <Button size="lg" className="w-full" onClick={openPaymentDialog} disabled={cart.length === 0}>
                                    <CreditCard className="mr-2 h-4 w-4" /> Bayar
                                </Button>
                            </div>
                        </Card>
                    </div>
                </div>
            </div>
            <Dialog open={isPaymentDialogOpen} onOpenChange={setIsPaymentDialogOpen}>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle>Proses Pembayaran</DialogTitle>
                        <DialogDescription>Total Belanja: <span className="font-bold text-lg">{formatCurrency(total)}</span></DialogDescription>
                    </DialogHeader>
                    <Tabs value={paymentMethod} onValueChange={setPaymentMethod} className="w-full">
                        <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="cash">Cash</TabsTrigger>
                            <TabsTrigger value="card">Kartu</TabsTrigger>
                        </TabsList>
                        <TabsContent value="cash">
                            <div className="space-y-4 py-4">
                                <div className="space-y-2">
                                    <Label htmlFor="cashReceived">Uang Diterima (Rp)</Label>
                                    <Input id="cashReceived" type="number" placeholder="Contoh: 100000" value={cashReceived} onChange={(e) => setCashReceived(e.target.value)} />
                                </div>
                                <div className="text-right">
                                    <p className="text-sm text-muted-foreground">Kembalian</p>
                                    <p className="font-bold text-2xl text-green-600">{formatCurrency(change)}</p>
                                </div>
                            </div>
                        </TabsContent>
                        <TabsContent value="card">
                            <div className="space-y-4 py-4">
                               <div className="space-y-2">
                                    <Label>Pilih Bank</Label>
                                    <Select onValueChange={setSelectedBank} value={selectedBank}>
                                        <SelectTrigger><SelectValue placeholder="Pilih nama bank" /></SelectTrigger>
                                        <SelectContent>
                                            {bankList.map(bank => <SelectItem key={bank} value={bank}>{bank}</SelectItem>)}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="cardNumber">Nomor Kartu</Label>
                                    <Input id="cardNumber" type="text" placeholder="Masukkan nomor kartu" value={cardNumber} onChange={(e) => setCardNumber(e.target.value)} />
                                </div>
                            </div>
                        </TabsContent>
                    </Tabs>
                    <DialogFooter>
                        <Button onClick={handleCheckout} disabled={isProcessing} className="w-full">
                            {isProcessing ? 'Memproses...' : 'Konfirmasi Pembayaran'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}