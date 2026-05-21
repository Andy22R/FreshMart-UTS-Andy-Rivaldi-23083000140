import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useDB, store, idr, type Product } from "@/lib/store";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, ImagePlus, Package } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/products")({
  head: () => ({ meta: [{ title: "Produk — FreshMart ERP" }, { name: "description", content: "Kelola katalog produk minimarket: tambah, edit, hapus, dan upload gambar." }] }),
  component: ProductsPage,
});

const emptyForm: Omit<Product, "id"> = { name: "", sku: "", category: "", price: 0, stock: 0, image: "" };

function ProductsPage() {
  const db = useDB();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState(emptyForm);

  const list = db.products.filter((p) =>
    [p.name, p.sku, p.category].join(" ").toLowerCase().includes(query.toLowerCase()),
  );

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setOpen(true);
  }
  function openEdit(p: Product) {
    setEditing(p);
    setForm({ name: p.name, sku: p.sku, category: p.category, price: p.price, stock: p.stock, image: p.image });
    setOpen(true);
  }
  function submit() {
    if (!form.name || !form.sku) return toast.error("Nama dan SKU wajib diisi");
    if (editing) {
      store.updateProduct(editing.id, form);
      toast.success("Produk diperbarui");
    } else {
      store.addProduct(form);
      toast.success("Produk ditambahkan");
    }
    setOpen(false);
  }
  async function onImage(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    
    const formData = new FormData();
    formData.append("file", f);
    
    try {
      const baseUrl = typeof window !== "undefined" ? `${window.location.protocol}//${window.location.hostname}:3005` : "http://localhost:3005";
      const res = await fetch(`${baseUrl}/upload/product-image`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data.url) {
        setForm((s) => ({ ...s, image: data.url }));
        toast.success("Gambar berhasil diupload");
      } else {
        toast.error("Gagal upload gambar");
      }
    } catch (err) {
      toast.error("Gagal upload gambar");
    }
  }

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <PageHeader
        title="Produk"
        description="Kelola katalog produk minimarket Anda."
        actions={
          <>
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari produk..." className="h-9 w-56" />
            <Button onClick={openCreate} className="gradient-primary text-primary-foreground">
              <Plus className="h-4 w-4" /> Tambah Produk
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {list.map((p) => (
          <Card key={p.id} className="group overflow-hidden border-border/60 transition hover:border-primary/40 hover:glow-primary">
            <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-secondary to-card">
              {p.image ? (
                <img src={p.image} alt={p.name} className="h-full w-full object-cover transition group-hover:scale-105" />
              ) : (
                <div className="flex h-full items-center justify-center text-muted-foreground">
                  <Package className="h-12 w-12 opacity-40" />
                </div>
              )}
              <Badge className="absolute left-3 top-3 bg-background/80 text-foreground backdrop-blur">{p.category || "Umum"}</Badge>
              {p.stock < 50 && (
                <Badge className="absolute right-3 top-3 bg-destructive/85 text-destructive-foreground">Stok rendah</Badge>
              )}
            </div>
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-medium leading-tight">{p.name}</h3>
                  <p className="mt-0.5 text-xs text-muted-foreground">SKU: {p.sku}</p>
                </div>
                <span className="text-xs text-muted-foreground">{p.stock} pcs</span>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <span className="text-lg font-semibold text-gradient-primary">{idr(p.price)}</span>
                <div className="flex gap-1">
                  <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => openEdit(p)}>
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive hover:text-destructive"
                    onClick={() => { store.deleteProduct(p.id); toast.success("Produk dihapus"); }}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        {list.length === 0 && (
          <Card className="col-span-full border-dashed border-border/60 p-12 text-center text-sm text-muted-foreground">
            Tidak ada produk.
          </Card>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Produk" : "Tambah Produk"}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-3">
            <div className="flex items-center gap-4">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border/60 bg-secondary">
                {form.image ? <img src={form.image} className="h-full w-full object-cover" /> : <ImagePlus className="h-6 w-6 text-muted-foreground" />}
              </div>
              <Label className="cursor-pointer rounded-md border border-border/60 px-3 py-2 text-sm hover:bg-accent">
                Upload Gambar
                <input type="file" accept="image/*" className="hidden" onChange={onImage} />
              </Label>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2"><Label>Nama</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
              <div><Label>SKU</Label><Input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} /></div>
              <div><Label>Kategori</Label><Input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></div>
              <div><Label>Harga</Label><Input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: +e.target.value })} /></div>
              <div><Label>Stok</Label><Input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: +e.target.value })} /></div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>Batal</Button>
            <Button onClick={submit} className="gradient-primary text-primary-foreground">{editing ? "Simpan" : "Tambah"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
