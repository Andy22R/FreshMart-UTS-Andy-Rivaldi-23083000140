import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { Toaster } from "@/components/ui/sonner";
import { Bell, Search, Package, Users, Receipt } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useDB } from "@/lib/store";

import appCss from "../styles.css?url";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-gradient-primary">404</h1>
        <h2 className="mt-4 text-xl font-semibold">Halaman tidak ditemukan</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Halaman yang Anda cari tidak ada atau telah dipindahkan.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md gradient-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            Kembali ke Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  const router = useRouter();
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold">Terjadi kesalahan</h1>
        <p className="mt-2 text-sm text-muted-foreground">{error.message}</p>
        <button
          onClick={() => { router.invalidate(); reset(); }}
          className="mt-6 inline-flex items-center justify-center rounded-md gradient-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          Coba lagi
        </button>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "FreshMart ERP — Sistem Manajemen Minimarket" },
      { name: "description", content: "FreshMart ERP: kelola produk, customer, transaksi penjualan, dan pegawai minimarket dalam satu dashboard modern." },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { 
        rel: "icon", 
        type: "image/svg+xml",
        href: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2316a34a' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M11 20A7 7 0 0 1 14 6v6a5 5 0 0 1-10 0 5 5 0 0 1 5-5a7 7 0 0 1 7 7c0 4.34-3.4 8-8 8a9 9 0 1 1 -2-1'/><path d='M12 22a9 9 0 0 0 7-7c0-4.34-3.4-8-8-8'/></svg>"
      }
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <head><HeadContent /></head>
      <body>{children}<Scripts /></body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem("auth") === "true";
    }
    return false;
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const db = useDB();

  const filteredProducts = db.products.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.sku.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 3);
  const filteredCustomers = db.customers.filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 3);
  const filteredTransactions = db.transactions.filter(t => t.invoice.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 3);
  const totalResults = filteredProducts.length + filteredCustomers.length + filteredTransactions.length;

  useEffect(() => {
    const auth = localStorage.getItem("auth");
    if (auth === "true") {
      setIsAuthenticated(true);
    } else {
      setIsAuthenticated(false);
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem("auth", "true");
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem("auth");
    setIsAuthenticated(false);
  };

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <form onSubmit={handleLogin} className="w-full max-w-sm rounded-lg border border-border/60 bg-card p-6 shadow-sm">
          <div className="mb-6 flex flex-col items-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl gradient-primary text-primary-foreground shadow-lg mb-4">
              <span className="text-xl font-bold">FM</span>
            </div>
            <h2 className="text-2xl font-bold text-center text-gradient-primary">Login FreshMart</h2>
            <p className="text-sm text-muted-foreground mt-1">Masukkan kredensial Anda</p>
          </div>
          <div className="mb-4">
            <label className="block mb-2 text-sm font-medium">Username</label>
            <Input required placeholder="admin" />
          </div>
          <div className="mb-6">
            <label className="block mb-2 text-sm font-medium">Password</label>
            <Input required type="password" placeholder="••••••••" />
          </div>
          <button type="submit" className="w-full rounded-md gradient-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 transition-opacity">
            Masuk Dashboard
          </button>
        </form>
      </div>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <SidebarProvider>
        <div className="flex min-h-screen w-full bg-background">
          <AppSidebar />
          <div className="flex flex-1 flex-col">
            <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border/60 bg-background/80 px-4 backdrop-blur">
              <SidebarTrigger />
              <div className="relative hidden flex-1 max-w-md md:block group">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input 
                  placeholder="Cari produk, customer, invoice..." 
                  className="h-9 pl-9 bg-background/50 focus:bg-background transition-colors" 
                  value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); setShowSearch(true); }}
                  onFocus={() => setShowSearch(true)}
                  onBlur={() => setTimeout(() => setShowSearch(false), 200)}
                />
                
                {showSearch && searchQuery.trim().length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-1 rounded-md border border-border/60 bg-card/95 backdrop-blur shadow-lg z-50 p-2 overflow-hidden flex flex-col gap-3">
                    {totalResults === 0 ? (
                      <div className="p-3 text-center text-sm text-muted-foreground">Tidak ditemukan hasil.</div>
                    ) : (
                      <>
                        {filteredProducts.length > 0 && (
                          <div className="flex flex-col gap-1">
                            <div className="px-2 py-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5"><Package className="h-3 w-3" /> Produk</div>
                            {filteredProducts.map(p => (
                              <Link key={p.id} to="/products" className="flex flex-col px-2 py-1.5 text-sm rounded-md hover:bg-accent hover:text-accent-foreground transition-colors" onClick={() => setShowSearch(false)}>
                                <span className="font-medium truncate">{p.name}</span>
                                <span className="text-xs text-muted-foreground truncate">SKU: {p.sku}</span>
                              </Link>
                            ))}
                          </div>
                        )}
                        {filteredCustomers.length > 0 && (
                          <div className="flex flex-col gap-1">
                            <div className="px-2 py-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5"><Users className="h-3 w-3" /> Customer</div>
                            {filteredCustomers.map(c => (
                              <Link key={c.id} to="/customers" className="flex flex-col px-2 py-1.5 text-sm rounded-md hover:bg-accent hover:text-accent-foreground transition-colors" onClick={() => setShowSearch(false)}>
                                <span className="font-medium truncate">{c.name}</span>
                              </Link>
                            ))}
                          </div>
                        )}
                        {filteredTransactions.length > 0 && (
                          <div className="flex flex-col gap-1">
                            <div className="px-2 py-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5"><Receipt className="h-3 w-3" /> Transaksi</div>
                            {filteredTransactions.map(t => (
                              <Link key={t.id} to="/transactions" className="flex flex-col px-2 py-1.5 text-sm rounded-md hover:bg-accent hover:text-accent-foreground transition-colors" onClick={() => setShowSearch(false)}>
                                <span className="font-medium truncate">{t.invoice}</span>
                              </Link>
                            ))}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
              <div className="ml-auto flex items-center gap-2">
                <button className="relative inline-flex h-9 w-9 items-center justify-center rounded-md border border-border/60 hover:bg-accent">
                  <Bell className="h-4 w-4" />
                  <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-primary" />
                </button>
                <div 
                  onClick={handleLogout}
                  title="Logout"
                  className="h-9 w-9 rounded-full gradient-primary cursor-pointer hover:opacity-80 transition-opacity flex items-center justify-center text-primary-foreground text-xs font-bold"
                >
                  A
                </div>
              </div>
            </header>
            <main className="flex-1 p-4 sm:p-6 lg:p-8">
              <Outlet />
            </main>
          </div>
        </div>
        <Toaster />
      </SidebarProvider>
    </QueryClientProvider>
  );
}
