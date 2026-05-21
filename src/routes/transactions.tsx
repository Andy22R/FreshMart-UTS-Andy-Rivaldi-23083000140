import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useDB, store, idr, type Transaction } from "@/lib/store";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/transactions")({
  head: () => ({ meta: [{ title: "Transaksi — FreshMart ERP" }, { name: "description", content: "Catat dan kelola transaksi penjualan minimarket." }] }),
  component: TransactionsPage,
});

const empty: Omit<Transaction, "id"> = {
  invoice: "INV-" + new Date().toISOString().slice(0, 10).replace(/-/g, "") + "-" + Math.floor(Math.random() * 1000).toString().padStart(3, "0"),
  customerName: "Walk-in", items: 1, total: 0, paymentMethod: "Cash", status: "Paid", date: new Date().toISOString().slice(0, 10),
};

function TransactionsPage() {
  const db = useDB();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [form, setForm] = useState<Omit<Transaction, "id">>(empty);

  function openCreate() { setEditing(null); setForm({ ...empty, invoice: "INV-" + new Date().toISOString().slice(0, 10).replace(/-/g, "") + "-" + Math.floor(Math.random() * 1000).toString().padStart(3, "0") }); setOpen(true); }
  function openEdit(t: Transaction) { setEditing(t); setForm({ ...t }); setOpen(true); }
  function submit() {
    if (!form.invoice) return toast.error("Invoice wajib");
    if (editing) { store.updateTransaction(editing.id, form); toast.success("Transaksi diperbarui"); }
    else { store.addTransaction(form); toast.success("Transaksi ditambahkan"); }
    setOpen(false);
  }

  const totalToday = db.transactions.filter((t) => t.date === new Date().toISOString().slice(0, 10) && t.status === "Paid").reduce((s, t) => s + t.total, 0);

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <PageHeader title="Transaksi" description="Penjualan minimarket dan status pembayaran."
        actions={<Button onClick={openCreate} className="gradient-primary text-primary-foreground"><Plus className="h-4 w-4" />Transaksi Baru</Button>}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-border/60 p-4">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Penjualan Hari Ini</p>
          <p className="mt-2 text-2xl font-semibold text-gradient-primary">{idr(totalToday)}</p>
        </Card>
        <Card className="border-border/60 p-4">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Total Transaksi</p>
          <p className="mt-2 text-2xl font-semibold">{db.transactions.length}</p>
        </Card>
        <Card className="border-border/60 p-4">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Pending</p>
          <p className="mt-2 text-2xl font-semibold">{db.transactions.filter((t) => t.status === "Pending").length}</p>
        </Card>
      </div>

      <Card className="overflow-hidden border-border/60">
        <Table>
          <TableHeader>
            <TableRow className="bg-secondary/40 hover:bg-secondary/40">
              <TableHead>Invoice</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Tanggal</TableHead>
              <TableHead>Pembayaran</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Total</TableHead>
              <TableHead className="w-24 text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {db.transactions.map((t) => (
              <TableRow key={t.id}>
                <TableCell className="font-mono text-xs">{t.invoice}</TableCell>
                <TableCell>{t.customerName}</TableCell>
                <TableCell className="text-sm text-muted-foreground">{t.date}</TableCell>
                <TableCell><Badge variant="secondary">{t.paymentMethod}</Badge></TableCell>
                <TableCell>
                  <Badge className={
                    t.status === "Paid" ? "bg-primary/20 text-primary hover:bg-primary/20" :
                    t.status === "Pending" ? "bg-yellow-500/15 text-yellow-400 hover:bg-yellow-500/15" :
                    "bg-destructive/15 text-destructive hover:bg-destructive/15"
                  }>{t.status}</Badge>
                </TableCell>
                <TableCell className="text-right font-medium">{idr(t.total)}</TableCell>
                <TableCell className="text-right">
                  <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => openEdit(t)}><Pencil className="h-3.5 w-3.5" /></Button>
                  <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => { store.deleteTransaction(t.id); toast.success("Dihapus"); }}><Trash2 className="h-3.5 w-3.5" /></Button>
                </TableCell>
              </TableRow>
            ))}
            {db.transactions.length === 0 && <TableRow><TableCell colSpan={7} className="py-10 text-center text-sm text-muted-foreground">Belum ada transaksi.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? "Edit Transaksi" : "Transaksi Baru"}</DialogTitle></DialogHeader>
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2"><Label>Invoice</Label><Input value={form.invoice} onChange={(e) => setForm({ ...form, invoice: e.target.value })} /></div>
            <div className="col-span-2"><Label>Customer</Label><Input value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} /></div>
            <div><Label>Tanggal</Label><Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></div>
            <div><Label>Jumlah Item</Label><Input type="number" value={form.items} onChange={(e) => setForm({ ...form, items: +e.target.value })} /></div>
            <div><Label>Total</Label><Input type="number" value={form.total} onChange={(e) => setForm({ ...form, total: +e.target.value })} /></div>
            <div>
              <Label>Pembayaran</Label>
              <Select value={form.paymentMethod} onValueChange={(v) => setForm({ ...form, paymentMethod: v as Transaction["paymentMethod"] })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["Cash", "Card", "QRIS", "Transfer"].map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="col-span-2">
              <Label>Status</Label>
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v as Transaction["status"] })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["Paid", "Pending", "Refunded"].map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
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
