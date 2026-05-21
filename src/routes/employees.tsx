import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useDB, store, type Employee } from "@/lib/store";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, Upload, FileText, User, X } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/employees")({
  head: () => ({ meta: [{ title: "Pegawai — FreshMart ERP" }, { name: "description", content: "Kelola data pegawai, foto, dan dokumen kerja minimarket." }] }),
  component: EmployeesPage,
});

const empty: Omit<Employee, "id"> = {
  name: "", position: "", department: "", email: "", phone: "", photo: "", documents: [], joinedAt: new Date().toISOString().slice(0, 10),
};

function EmployeesPage() {
  const db = useDB();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Employee | null>(null);
  const [form, setForm] = useState<Omit<Employee, "id">>(empty);
  const [query, setQuery] = useState("");

  const list = db.employees.filter((e) => [e.name, e.position, e.department].join(" ").toLowerCase().includes(query.toLowerCase()));

  function openCreate() { setEditing(null); setForm(empty); setOpen(true); }
  function openEdit(e: Employee) { setEditing(e); setForm({ ...e }); setOpen(true); }
  function submit() {
    if (!form.name) return toast.error("Nama wajib diisi");
    if (editing) { store.updateEmployee(editing.id, form); toast.success("Pegawai diperbarui"); }
    else { store.addEmployee(form); toast.success("Pegawai ditambahkan"); }
    setOpen(false);
  }
  async function onPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; if (!f) return;
    const formData = new FormData();
    formData.append("file", f);
    try {
      const baseUrl = typeof window !== "undefined" ? `${window.location.protocol}//${window.location.hostname}:3005` : "http://localhost:3005";
      const res = await fetch(`${baseUrl}/upload/employee-photo`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data.url) {
        setForm((s) => ({ ...s, photo: data.url }));
        toast.success("Foto berhasil diupload");
      } else {
        toast.error("Gagal upload foto");
      }
    } catch (err) {
      toast.error("Gagal upload foto");
    }
  }
  async function onDoc(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    const docs: { name: string; data: string }[] = [];
    for (const f of files) {
      const formData = new FormData();
      formData.append("file", f);
      try {
        const baseUrl = typeof window !== "undefined" ? `${window.location.protocol}//${window.location.hostname}:3005` : "http://localhost:3005";
        const res = await fetch(`${baseUrl}/upload/employee-document`, {
          method: "POST",
          body: formData,
        });
        const data = await res.json();
        if (data.url) {
          docs.push({ name: f.name, data: data.url });
        }
      } catch (err) {
        toast.error(`Gagal upload dokumen ${f.name}`);
      }
    }
    setForm((s) => ({ ...s, documents: [...(s.documents || []), ...docs] }));
    if (docs.length > 0) toast.success(`${docs.length} dokumen berhasil diupload`);
  }

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <PageHeader title="Pegawai" description="Data pegawai, foto profil, dan dokumen kerja."
        actions={
          <>
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari pegawai..." className="h-9 w-56" />
            <Button onClick={openCreate} className="gradient-primary text-primary-foreground"><Plus className="h-4 w-4" />Tambah Pegawai</Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((e) => (
          <Card key={e.id} className="border-border/60 transition hover:border-primary/40">
            <CardContent className="p-5">
              <div className="flex items-start gap-4">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl gradient-primary">
                  {e.photo ? <img src={e.photo} className="h-full w-full object-cover" /> : (
                    <div className="flex h-full items-center justify-center text-primary-foreground"><User className="h-7 w-7" /></div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-semibold">{e.name}</h3>
                  <p className="text-sm text-primary">{e.position}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{e.department}</p>
                </div>
                <div className="flex flex-col gap-1">
                  <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => openEdit(e)}><Pencil className="h-3.5 w-3.5" /></Button>
                  <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => { store.deleteEmployee(e.id); toast.success("Dihapus"); }}><Trash2 className="h-3.5 w-3.5" /></Button>
                </div>
              </div>
              <div className="mt-4 space-y-1.5 border-t border-border/60 pt-3 text-xs text-muted-foreground">
                <p>{e.email}</p>
                <p>{e.phone}</p>
                <div className="flex items-center justify-between pt-1">
                  <span>Bergabung: {e.joinedAt}</span>
                  <Badge variant="secondary" className="gap-1"><FileText className="h-3 w-3" />{(e.documents || []).length} dok</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        {list.length === 0 && <Card className="col-span-full border-dashed p-12 text-center text-sm text-muted-foreground">Belum ada pegawai.</Card>}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{editing ? "Edit Pegawai" : "Tambah Pegawai"}</DialogTitle></DialogHeader>
          <div className="grid gap-3">
            <div className="flex items-center gap-4">
              <div className="h-20 w-20 overflow-hidden rounded-xl gradient-primary">
                {form.photo ? <img src={form.photo} className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-primary-foreground"><User className="h-8 w-8" /></div>}
              </div>
              <Label className="cursor-pointer rounded-md border border-border/60 px-3 py-2 text-sm hover:bg-accent">
                Upload Foto
                <input type="file" accept="image/*" className="hidden" onChange={onPhoto} />
              </Label>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2"><Label>Nama</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
              <div><Label>Jabatan</Label><Input value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} /></div>
              <div><Label>Departemen</Label><Input value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} /></div>
              <div><Label>Email</Label><Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
              <div><Label>Telepon</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
              <div className="col-span-2"><Label>Tgl Bergabung</Label><Input type="date" value={form.joinedAt} onChange={(e) => setForm({ ...form, joinedAt: e.target.value })} /></div>
            </div>
            <div>
              <Label>Dokumen Kerja</Label>
              <Label className="mt-1 flex cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-border/60 px-3 py-4 text-sm text-muted-foreground hover:bg-accent">
                <Upload className="h-4 w-4" /> Upload dokumen (multi)
                <input type="file" multiple className="hidden" onChange={onDoc} />
              </Label>
              {(form.documents || []).length > 0 && (
                <ul className="mt-2 space-y-1">
                  {(form.documents || []).map((d, i) => (
                    <li key={i} className="flex items-center justify-between rounded-md bg-secondary/60 px-2 py-1 text-xs">
                      <span className="flex items-center gap-2 truncate"><FileText className="h-3.5 w-3.5 text-primary" />{d.name}</span>
                      <button onClick={() => setForm((s) => ({ ...s, documents: (s.documents || []).filter((_, j) => j !== i) }))}>
                        <X className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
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
