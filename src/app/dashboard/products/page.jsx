'use client';

// import Image from 'next/image';
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { PlusCircle, MoreHorizontal, Pen, Trash, Image as ImageIcon } from 'lucide-react';
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);
}

export default function ProductsPage() {
    const { data: session } = useSession();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [currentProduct, setCurrentProduct] = useState(null);
    const [imageFile, setImageFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/products');
            if (!res.ok) throw new Error("Gagal mengambil data produk");
            setProducts(await res.json());
        } catch (error) {
            toast.error("Gagal Memuat Data", { description: error.message });
        } finally {
            setLoading(false);
        }
    };

    const handleImageChange = (e) => {
        const file = e.target.files?.[0];
        if (file) {
            setImageFile(file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const openAddDialog = () => {
        setCurrentProduct({ name: '', price: '', stock: '', sku: '' });
        setImageFile(null);
        setPreviewUrl(null);
        setIsDialogOpen(true);
    };

    const openEditDialog = (product) => {
        setCurrentProduct(product);
        setImageFile(null);
        setPreviewUrl(product.imageUrl || null);
        setIsDialogOpen(true);
    };

    const handleInputChange = (e) => {
        const { id, value } = e.target;
        setCurrentProduct(prev => ({ ...prev, [id]: value }));
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        const isEditing = !!currentProduct._id;
        const url = isEditing ? `/api/products/${currentProduct._id}` : '/api/products';
        const method = isEditing ? 'PUT' : 'POST';

        const formData = new FormData();
        formData.append('name', currentProduct.name);
        formData.append('price', currentProduct.price);
        formData.append('stock', currentProduct.stock);
        if (currentProduct.sku) {
            formData.append('sku', currentProduct.sku);
        }
        if (imageFile) {
            formData.append('image', imageFile);
        }

        try {
            const res = await fetch(url, {
                method: method,
                body: formData, 
            });

            if (!res.ok) {
                if (res.status === 409) {
                    const errorData = await res.json();
                    toast.error("SKU Duplikat", {
                        description: `SKU '${currentProduct.sku}' sudah digunakan oleh produk '${errorData.productName}'.`,
                    });
                } else {
                    const errorData = await res.json();
                    throw new Error(errorData.message || `Gagal ${isEditing ? 'mengupdate' : 'menyimpan'} produk`);
                }
                return;
            }

            toast.success("Sukses!", {
                description: `Produk berhasil ${isEditing ? 'diupdate' : 'disimpan'}.`,
            });
            
            setIsDialogOpen(false);
            fetchProducts();
        } catch (error) {
            toast.error("Error!", { description: error.message });
        }
    };

    const handleDeleteClick = (product) => {
        setCurrentProduct(product);
        setIsDeleteDialogOpen(true);
    };

    const confirmDelete = async () => {
        if (!currentProduct?._id) return;
        try {
            const res = await fetch(`/api/products/${currentProduct._id}`, {
                method: 'DELETE',
            });
            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.message || "Gagal menghapus produk.");
            }
            toast.success("Sukses!", { description: "Produk berhasil dihapus." });
            setIsDeleteDialogOpen(false);
            fetchProducts();
        } catch (error) {
            toast.error("Error!", { description: error.message });
        }
    };

    return (
        <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
            <div className="flex items-center">
                <h1 className="text-lg font-semibold md:text-2xl">Manajemen Produk</h1>
                <div className="ml-auto flex items-center gap-2">
                    <Button size="sm" className="h-8 gap-1" onClick={openAddDialog}>
                        <PlusCircle className="h-3.5 w-3.5" />
                        <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                            Tambah Produk
                        </span>
                    </Button>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Daftar Produk</CardTitle>
                    <CardDescription>Kelola semua produk Anda di sini.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="hidden w-[80px] sm:table-cell">Gambar</TableHead>
                                <TableHead>Nama Produk</TableHead>
                                <TableHead>SKU/Barcode</TableHead>
                                <TableHead>Stok</TableHead>
                                <TableHead className="text-right">Harga</TableHead>
                                <TableHead><span className="sr-only">Actions</span></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow><TableCell colSpan={6} className="text-center">Memuat data...</TableCell></TableRow>
                            ) : products.length > 0 ? (
                                products.map((product) => (
                                    <TableRow key={product._id}>
                                        <TableCell className="hidden sm:table-cell">
                                            {product.imageUrl ? (
                                                <img
                                                    alt={product.name}
                                                    className="aspect-square rounded-md object-cover"
                                                    height="64"
                                                    src={product.imageUrl}
                                                    width="64"
                                                />
                                            ) : (
                                                <div className="h-16 w-16 bg-muted flex items-center justify-center rounded-md">
                                                    <ImageIcon className="h-8 w-8 text-gray-400" />
                                                </div>
                                            )}
                                        </TableCell>
                                        <TableCell className="font-medium">{product.name}</TableCell>
                                        <TableCell>{product.sku || '-'}</TableCell>
                                        <TableCell>{product.stock}</TableCell>
                                        <TableCell className="text-right">{formatCurrency(product.price)}</TableCell>
                                        <TableCell>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button aria-haspopup="true" size="icon" variant="ghost">
                                                        <MoreHorizontal className="h-4 w-4" />
                                                        <span className="sr-only">Toggle menu</span>
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuLabel>Aksi</DropdownMenuLabel>
                                                    <DropdownMenuItem onClick={() => openEditDialog(product)}>
                                                        <Pen className="mr-2 h-4 w-4" /> Edit
                                                    </DropdownMenuItem>
                                                    {session?.user?.role === 'admin' && (
                                                        <DropdownMenuItem className="text-red-600 focus:text-red-500 focus:bg-red-50" onClick={() => handleDeleteClick(product)}>
                                                            <Trash className="mr-2 h-4 w-4" /> Hapus
                                                        </DropdownMenuItem>
                                                    )}
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow><TableCell colSpan={6} className="text-center">Belum ada produk.</TableCell></TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
            
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle>{currentProduct?._id ? 'Edit Produk' : 'Tambah Produk Baru'}</DialogTitle>
                        <DialogDescription>Isi detail produk di bawah ini. Klik simpan jika sudah selesai.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleFormSubmit}>
                        <div className="grid gap-4 py-4">
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="name" className="text-right">Nama</Label>
                                <Input id="name" value={currentProduct?.name || ''} onChange={handleInputChange} className="col-span-3" required />
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="price" className="text-right">Harga</Label>
                                <Input id="price" type="number" value={currentProduct?.price || ''} onChange={handleInputChange} className="col-span-3" required/>
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="stock" className="text-right">Stok</Label>
                                <Input id="stock" type="number" value={currentProduct?.stock || ''} onChange={handleInputChange} className="col-span-3" required/>
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="sku" className="text-right">SKU/Barcode</Label>
                                <Input id="sku" value={currentProduct?.sku || ''} onChange={handleInputChange} className="col-span-3" />
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="image" className="text-right">Gambar</Label>
                                <div className="col-span-3">
                                    <Input id="image" type="file" onChange={handleImageChange} accept="image/*" />
                                    {previewUrl && (
                                        <div className="mt-2">
                                            <p className="text-sm text-muted-foreground">Preview:</p>
                                            <img src={previewUrl} alt="Preview" width={80} height={80} className="rounded-md object-cover aspect-square"/>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Batal</Button>
                            <Button type="submit">Simpan</Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
            
            <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Apakah Anda yakin?</DialogTitle>
                        <DialogDescription>
                            Tindakan ini tidak bisa dibatalkan. Ini akan menghapus produk
                            <span className="font-semibold"> {currentProduct?.name} </span>
                            secara permanen.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>Batal</Button>
                        <Button variant="destructive" onClick={confirmDelete}>Ya, Hapus</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </main>
    );
}