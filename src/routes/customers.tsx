import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useDB, store, type Customer } from "@/lib/store";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/customers")({
  head: () => ({ meta: [{ title: "Customer — FreshMart ERP" }, { name: "description", content: "Kelola data pelanggan dan loyalty points minimarket." }] }),
  component: CustomersPage,
});

const empty: Omit<Customer, "id"> = { name: "", phone: "", email: "", joinedAt: new Date().toISOString().slice(0, 10), points: 0 };

function CustomersPage() {
  const db = useDB();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [form, setForm] = useState(empty);
  const [query, setQuery] = useState("");

  const list = db.customers.filter((c) => [c.name, c.email, c.phone].join(" ").toLowerCase().includes(query.toLowerCase()));

  function openCreate() { setEditing(null); setForm(empty); setOpen(true); }
  function openEdit(c: Customer) { setEditing(c); setForm({ ...c }); setOpen(true); }
  function submit() {
    if (!form.name) return toast.error("Nama wajib diisi");
    if (editing) { store.updateCustomer(editing.id, form); toast.success("Customer diperbarui"); }
    else { store.addCustomer(form); toast.success("Customer ditambahkan"); }
    setOpen(false);
  }

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <PageHeader title="Customer" description="Daftar pelanggan dan poin loyalty."
        actions={
          <>
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari customer..." className="h-9 w-56" />
            <Button onClick={openCreate} className="gradient-primary text-primary-foreground"><Plus className="h-4 w-4" />Tambah Customer</Button>
          </>
        }
      />

      <Card className="overflow-hidden border-border/60">
        <Table>
          <TableHeader>
            <TableRow className="bg-secondary/40 hover:bg-secondary/40">
              <TableHead>Nama</TableHead>
              <TableHead>Kontak</TableHead>
              <TableHead>Bergabung</TableHead>
              <TableHead className="text-right">Points</TableHead>
              <TableHead className="w-24 text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {list.map((c) => (
              <TableRow key={c.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full gradient-primary text-xs font-semibold text-primary-foreground">
                      {c.name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                    </div>
                    <div>
                      <p className="font-medium">{c.name}</p>
                      <p className="text-xs text-muted-foreground">{c.email}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-sm">{c.phone}</TableCell>
                <TableCell className="text-sm text-muted-foreground">{c.joinedAt}</TableCell>
                <TableCell className="text-right"><Badge variant="secondary" className="bg-primary/15 text-primary">{c.points} pts</Badge></TableCell>
                <TableCell className="text-right">
                  <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => openEdit(c)}><Pencil className="h-3.5 w-3.5" /></Button>
                  <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => { store.deleteCustomer(c.id); toast.success("Dihapus"); }}><Trash2 className="h-3.5 w-3.5" /></Button>
                </TableCell>
              </TableRow>
            ))}
            {list.length === 0 && <TableRow><TableCell colSpan={5} className="py-10 text-center text-sm text-muted-foreground">Belum ada customer.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? "Edit Customer" : "Tambah Customer"}</DialogTitle></DialogHeader>
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2"><Label>Nama</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div><Label>Telepon</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
            <div><Label>Email</Label><Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            <div><Label>Tgl Bergabung</Label><Input type="date" value={form.joinedAt} onChange={(e) => setForm({ ...form, joinedAt: e.target.value })} /></div>
            <div><Label>Points</Label><Input type="number" value={form.points} onChange={(e) => setForm({ ...form, points: +e.target.value })} /></div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>Batal</Button>
            <Button onClick={submit} className="gradient-primary text-primary-foreground">Simpan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
