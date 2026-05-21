import { createFileRoute } from "@tanstack/react-router";
import { useDB, idr } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Package, Users, Receipt, UserCog, TrendingUp, ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — FreshMart ERP" },
      { name: "description", content: "Ringkasan operasional minimarket: penjualan, stok, customer, dan pegawai dalam satu pandangan." },
    ],
  }),
  component: Dashboard,
});

function Stat({
  label, value, hint, icon: Icon, trend,
}: { label: string; value: string; hint?: string; icon: any; trend?: string }) {
  return (
    <Card className="relative overflow-hidden border-border/60 bg-card/80">
      <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-primary/10 blur-2xl" />
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
            <p className="mt-2 text-3xl font-semibold tracking-tight">{value}</p>
            {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/15 text-primary">
            <Icon className="h-5 w-5" />
          </div>
        </div>
        {trend && (
          <div className="mt-3 inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
            <ArrowUpRight className="h-3 w-3" /> {trend}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function Dashboard() {
  const db = useDB();
  const totalSales = db.transactions.filter((t) => t.status === "Paid").reduce((s, t) => s + t.total, 0);
  const lowStock = db.products.filter((p) => p.stock < 50);
  const recent = db.transactions.slice(0, 5);

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-primary">Selamat datang kembali</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">Dashboard <span className="text-gradient-primary">FreshMart</span></h1>
          <p className="mt-1 text-sm text-muted-foreground">Ringkasan operasional minimarket Anda hari ini.</p>
        </div>
        <Badge variant="secondary" className="w-fit gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" /> Sistem online
        </Badge>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Total Penjualan" value={idr(totalSales)} icon={TrendingUp} trend="+12.4% bulan ini" />
        <Stat label="Produk" value={String(db.products.length)} hint={`${lowStock.length} stok menipis`} icon={Package} />
        <Stat label="Customer" value={String(db.customers.length)} icon={Users} trend="+3 baru" />
        <Stat label="Pegawai" value={String(db.employees.length)} icon={UserCog} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2 border-border/60">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Transaksi Terbaru</CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="px-0">
            <div className="divide-y divide-border/60">
              {recent.map((t) => (
                <div key={t.id} className="flex items-center justify-between px-6 py-3 text-sm">
                  <div>
                    <p className="font-medium">{t.invoice}</p>
                    <p className="text-xs text-muted-foreground">{t.customerName} • {t.items} item • {t.date}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant={t.status === "Paid" ? "default" : t.status === "Pending" ? "secondary" : "destructive"} className={t.status === "Paid" ? "bg-primary/20 text-primary hover:bg-primary/20" : ""}>{t.status}</Badge>
                    <span className="w-24 text-right font-medium">{idr(t.total)}</span>
                  </div>
                </div>
              ))}
              {recent.length === 0 && <p className="px-6 py-8 text-center text-sm text-muted-foreground">Belum ada transaksi.</p>}
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/60">
          <CardHeader>
            <CardTitle className="text-base">Stok Menipis</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {lowStock.slice(0, 6).map((p) => (
              <div key={p.id} className="flex items-center justify-between text-sm">
                <div>
                  <p className="font-medium">{p.name}</p>
                  <p className="text-xs text-muted-foreground">{p.sku}</p>
                </div>
                <Badge variant="secondary" className="bg-destructive/15 text-destructive">{p.stock} pcs</Badge>
              </div>
            ))}
            {lowStock.length === 0 && <p className="text-sm text-muted-foreground">Semua stok aman.</p>}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
