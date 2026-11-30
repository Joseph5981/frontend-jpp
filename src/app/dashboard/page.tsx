"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { api, ApiError, clearToken, getToken } from "@/lib/api";

type Product = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  createdAt: string;
};

const emptyForm = { name: "", description: "", price: "", stock: "" };

export default function DashboardPage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const logout = useCallback(() => {
    clearToken();
    router.replace("/login");
  }, [router]);

  const handleError = useCallback(
    (err: unknown) => {
      if (err instanceof ApiError && err.status === 401) {
        logout();
        return;
      }
      setError(err instanceof Error ? err.message : "Error inesperado");
    },
    [logout],
  );

  const load = useCallback(async () => {
    try {
      setProducts(await api<Product[]>("/products"));
    } catch (err) {
      handleError(err);
    }
  }, [handleError]);

  useEffect(() => {
    if (!getToken()) {
      router.replace("/login");
      return;
    }
    load();
  }, [router, load]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    const body = JSON.stringify({
      name: form.name,
      description: form.description,
      price: Number(form.price),
      stock: Number(form.stock),
    });
    try {
      if (editingId) {
        await api(`/products/${editingId}`, { method: "PATCH", body });
      } else {
        await api("/products", { method: "POST", body });
      }
      setForm(emptyForm);
      setEditingId(null);
      await load();
    } catch (err) {
      handleError(err);
    }
  }

  function startEdit(p: Product) {
    setEditingId(p.id);
    setForm({
      name: p.name,
      description: p.description ?? "",
      price: String(p.price),
      stock: String(p.stock),
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function handleDelete(id: string) {
    if (!confirm("¿Eliminar este producto?")) return;
    try {
      await api(`/products/${id}`, { method: "DELETE" });
      await load();
    } catch (err) {
      handleError(err);
    }
  }

  const totalStock = products.reduce((sum, p) => sum + p.stock, 0);
  const totalValue = products.reduce(
    (sum, p) => sum + Number(p.price) * p.stock,
    0,
  );

  const inputClass =
    "w-full rounded border border-gray-300 bg-white px-3 py-2 text-gray-900";

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="flex items-center justify-between bg-white px-6 py-4 shadow">
        <h1 className="text-xl font-bold">Dashboard de productos</h1>
        <button
          onClick={logout}
          className="rounded bg-gray-800 px-4 py-2 text-sm text-white hover:bg-gray-900"
        >
          Cerrar sesión
        </button>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 p-6">
        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-white p-4 shadow">
            <p className="text-sm text-gray-500">Productos</p>
            <p className="text-2xl font-bold">{products.length}</p>
          </div>
          <div className="rounded-xl bg-white p-4 shadow">
            <p className="text-sm text-gray-500">Unidades en stock</p>
            <p className="text-2xl font-bold">{totalStock}</p>
          </div>
          <div className="rounded-xl bg-white p-4 shadow">
            <p className="text-sm text-gray-500">Valor del inventario</p>
            <p className="text-2xl font-bold">Q{totalValue.toFixed(2)}</p>
          </div>
        </section>

        <form
          onSubmit={handleSubmit}
          className="space-y-3 rounded-xl bg-white p-4 shadow"
        >
          <h2 className="font-semibold">
            {editingId ? "Editar producto" : "Nuevo producto"}
          </h2>
          {error && (
            <p className="rounded bg-red-100 p-2 text-sm text-red-700">{error}</p>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              required
              placeholder="Nombre"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={inputClass}
            />
            <input
              placeholder="Descripción"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={inputClass}
            />
            <input
              required
              type="number"
              step="0.01"
              min="0"
              placeholder="Precio"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              className={inputClass}
            />
            <input
              required
              type="number"
              step="1"
              min="0"
              placeholder="Stock"
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
              className={inputClass}
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
            >
              {editingId ? "Guardar cambios" : "Crear producto"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={cancelEdit}
                className="rounded border border-gray-300 px-4 py-2"
              >
                Cancelar
              </button>
            )}
          </div>
        </form>

        <div className="overflow-x-auto rounded-xl bg-white shadow">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-100 text-gray-600">
              <tr>
                <th className="p-3">Nombre</th>
                <th className="p-3">Descripción</th>
                <th className="p-3">Precio</th>
                <th className="p-3">Stock</th>
                <th className="p-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {products.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-4 text-center text-gray-500">
                    No hay productos todavía.
                  </td>
                </tr>
              )}
              {products.map((p) => (
                <tr key={p.id} className="border-t border-gray-200">
                  <td className="p-3 font-medium">{p.name}</td>
                  <td className="p-3">{p.description}</td>
                  <td className="p-3">Q{Number(p.price).toFixed(2)}</td>
                  <td className="p-3">{p.stock}</td>
                  <td className="space-x-2 p-3 text-right">
                    <button
                      onClick={() => startEdit(p)}
                      className="rounded bg-amber-500 px-3 py-1 text-white hover:bg-amber-600"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleDelete(p.id)}
                      className="rounded bg-red-600 px-3 py-1 text-white hover:bg-red-700"
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}