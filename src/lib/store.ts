import { useSyncExternalStore } from "react";

export type Product = {
  id: string;
  name: string;
  sku: string;
  category: string;
  price: number;
  stock: number;
  image?: string;
};

export type Customer = {
  id: string;
  name: string;
  phone: string;
  email: string;
  joinedAt: string;
  points: number;
};

export type Transaction = {
  id: string;
  invoice: string;
  customerName: string;
  items: number;
  total: number;
  paymentMethod: "Cash" | "Card" | "QRIS" | "Transfer";
  status: "Paid" | "Pending" | "Refunded";
  date: string;
};

export type Employee = {
  id: string;
  name: string;
  position: string;
  department: string;
  email: string;
  phone: string;
  photo?: string;
  documents: { name: string; data: string }[];
  joinedAt: string;
};

type DB = {
  products: Product[];
  customers: Customer[];
  transactions: Transaction[];
  employees: Employee[];
};

const emptyState: DB = {
  products: [],
  customers: [],
  transactions: [],
  employees: [],
};

let state: DB = emptyState;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((l) => l());
}

const API_URL = typeof window !== "undefined" ? `${window.location.protocol}//${window.location.hostname}:3005/api` : "http://localhost:3005/api";

async function fetchAll() {
  try {
    const [products, customers, transactions, employees] = await Promise.all([
      fetch(`${API_URL}/products`).then((r) => r.json()),
      fetch(`${API_URL}/customers`).then((r) => r.json()),
      fetch(`${API_URL}/transactions`).then((r) => r.json()),
      fetch(`${API_URL}/employees`).then((r) => r.json()),
    ]);
    
    // Ensure data is array (in case of server error returning object)
    state = {
      products: Array.isArray(products) ? products : [],
      customers: Array.isArray(customers) ? customers : [],
      transactions: Array.isArray(transactions) ? transactions : [],
      employees: Array.isArray(employees) ? employees : [],
    };
    notify();
  } catch (error) {
    console.error("Failed to fetch data:", error);
  }
}

if (typeof window !== "undefined") {
  fetchAll();
}

export const store = {
  get: () => state,
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
  
  // Products
  async addProduct(p: Omit<Product, "id">) {
    try {
      const res = await fetch(`${API_URL}/products`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(p),
      });
      if (!res.ok) throw new Error(await res.text());
      const newP = await res.json();
      state = { ...state, products: [newP, ...state.products] };
      notify();
    } catch (e) {
      console.error("ADD PRODUCT ERROR:", e);
      alert("Gagal tambah produk: " + String(e));
    }
  },
  async updateProduct(id: string, p: Partial<Product>) {
    try {
      const res = await fetch(`${API_URL}/products/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(p),
      });
      if (!res.ok) throw new Error(await res.text());
      const updated = await res.json();
      state = { ...state, products: state.products.map((x) => (x.id === id ? updated : x)) };
      notify();
    } catch (e) {
      console.error(e);
      alert("Gagal update produk: " + String(e));
    }
  },
  async deleteProduct(id: string) {
    try {
      const res = await fetch(`${API_URL}/products/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(await res.text());
      state = { ...state, products: state.products.filter((x) => x.id !== id) };
      notify();
    } catch (e) {
      console.error(e);
    }
  },

  // Customers
  async addCustomer(c: Omit<Customer, "id">) {
    try {
      const res = await fetch(`${API_URL}/customers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(c),
      });
      if (!res.ok) throw new Error(await res.text());
      const newC = await res.json();
      state = { ...state, customers: [newC, ...state.customers] };
      notify();
    } catch (e) {
      console.error("ADD CUSTOMER ERROR:", e);
      alert("Gagal tambah customer: " + String(e));
    }
  },
  async updateCustomer(id: string, c: Partial<Customer>) {
    try {
      const res = await fetch(`${API_URL}/customers/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(c),
      });
      if (!res.ok) throw new Error(await res.text());
      const updated = await res.json();
      state = { ...state, customers: state.customers.map((x) => (x.id === id ? updated : x)) };
      notify();
    } catch (e) {
      console.error(e);
      alert("Gagal update customer: " + String(e));
    }
  },
  async deleteCustomer(id: string) {
    try {
      const res = await fetch(`${API_URL}/customers/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(await res.text());
      state = { ...state, customers: state.customers.filter((x) => x.id !== id) };
      notify();
    } catch (e) {
      console.error(e);
    }
  },

  // Transactions
  async addTransaction(t: Omit<Transaction, "id">) {
    try {
      const res = await fetch(`${API_URL}/transactions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(t),
      });
      if (!res.ok) throw new Error(await res.text());
      const newT = await res.json();
      state = { ...state, transactions: [newT, ...state.transactions] };
      notify();
    } catch (e) {
      console.error("ADD TRANSACTION ERROR:", e);
      alert("Gagal tambah transaksi: " + String(e));
    }
  },
  async updateTransaction(id: string, t: Partial<Transaction>) {
    try {
      const res = await fetch(`${API_URL}/transactions/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(t),
      });
      if (!res.ok) throw new Error(await res.text());
      const updated = await res.json();
      state = { ...state, transactions: state.transactions.map((x) => (x.id === id ? updated : x)) };
      notify();
    } catch (e) {
      console.error(e);
      alert("Gagal update transaksi: " + String(e));
    }
  },
  async deleteTransaction(id: string) {
    try {
      const res = await fetch(`${API_URL}/transactions/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(await res.text());
      state = { ...state, transactions: state.transactions.filter((x) => x.id !== id) };
      notify();
    } catch (e) {
      console.error(e);
    }
  },

  // Employees
  async addEmployee(e: Omit<Employee, "id">) {
    try {
      const res = await fetch(`${API_URL}/employees`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(e),
      });
      if (!res.ok) throw new Error(await res.text());
      const newE = await res.json();
      state = { ...state, employees: [newE, ...state.employees] };
      notify();
    } catch (err) {
      console.error("ADD EMPLOYEE ERROR:", err);
      alert("Gagal tambah pegawai: " + String(err));
    }
  },
  async updateEmployee(id: string, e: Partial<Employee>) {
    try {
      const res = await fetch(`${API_URL}/employees/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(e),
      });
      if (!res.ok) throw new Error(await res.text());
      const updated = await res.json();
      state = { ...state, employees: state.employees.map((x) => (x.id === id ? updated : x)) };
      notify();
    } catch (err) {
      console.error(err);
      alert("Gagal update pegawai: " + String(err));
    }
  },
  async deleteEmployee(id: string) {
    try {
      const res = await fetch(`${API_URL}/employees/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(await res.text());
      state = { ...state, employees: state.employees.filter((x) => x.id !== id) };
      notify();
    } catch (err) {
      console.error(err);
    }
  },
};

export function useDB() {
  return useSyncExternalStore(
    (cb) => store.subscribe(cb),
    () => store.get(),
    () => emptyState,
  );
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as string);
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}

export const idr = (n: number) => "Rp " + n.toLocaleString("id-ID");
