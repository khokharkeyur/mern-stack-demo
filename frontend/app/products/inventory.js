"use client";

import { Archive, Box, CircleAlert, Package, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { apiErrorMessage, productApi } from "../../lib/api";

const blankProduct = { name: "", description: "", price: "", stock: "" };
const priceFormat = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function Inventory() {
  const [products, setProducts] = useState([]);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [message, setMessage] = useState("");
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState(blankProduct);
  const [editingId, setEditingId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState("");
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    productApi.list({ signal: controller.signal })
      .then((items) => { if (!controller.signal.aborted) setProducts(items); })
      .catch((error) => { if (!controller.signal.aborted) setListError(apiErrorMessage(error)); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [loadAttempt]);

  const search = query.trim().toLowerCase();
  const visibleProducts = products.filter((product) =>
    `${product.name} ${product.description}`.toLowerCase().includes(search));

  function resetForm() {
    setDraft(blankProduct);
    setEditingId(null);
    setFormError("");
  }

  async function editProduct(id) {
    setBusy(true);
    setFormError("");
    setMessage("");
    setDeleteId(null);
    try {
      const { name, description, price, stock } = await productApi.get(id);
      setDraft({ name, description, price, stock });
      setEditingId(id);
    } catch (error) {
      setMessage(apiErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (editingId) document.getElementById("product-name")?.focus();
  }, [editingId]);

  function reloadProducts() {
    setListError("");
    setLoading(true);
    setLoadAttempt((attempt) => attempt + 1);
  }

  async function saveProduct(event) {
    event.preventDefault();
    setBusy(true);
    setFormError("");
    setMessage("");
    const values = { ...draft, price: Number(draft.price), stock: Number(draft.stock) };

    try {
      const saved = editingId ? await productApi.update(editingId, values) : await productApi.create(values);
      setProducts((items) => editingId
        ? items.map((product) => product._id === saved._id ? saved : product)
        : [saved, ...items]);
      setMessage(editingId ? "Product updated." : "Product added.");
      resetForm();
    } catch (error) {
      setFormError(apiErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function removeProduct() {
    setBusy(true);
    setMessage("");
    try {
      await productApi.remove(deleteId);
      setProducts((items) => items.filter((product) => product._id !== deleteId));
      if (editingId === deleteId) resetForm();
      setDeleteId(null);
      setMessage("Product deleted.");
    } catch (error) {
      setMessage(apiErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  const stats = [
    { label: "Total products", value: products.length, Icon: Package },
    { label: "Units in stock", value: products.reduce((total, product) => total + product.stock, 0), Icon: Box },
    { label: "Out of stock", value: products.filter((product) => product.stock === 0).length, Icon: Archive },
  ];

  return (
    <main className="mx-auto max-w-7xl px-4 py-9 sm:px-8 lg:py-12">
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Product inventory</h1>
      <p className="mt-2 text-muted">Manage your catalog, prices, and stock levels.</p>

      <div className="mt-7 grid gap-3 sm:grid-cols-3">
        {stats.map(({ label, value, Icon }) => (
          <div key={label} className="panel flex items-center gap-3 p-4 sm:gap-4 sm:p-5">
            <span className="rounded-xl bg-mint p-3 text-pine"><Icon size={21} aria-hidden /></span>
            <div>
              <p className="text-sm font-medium text-muted">{label}</p>
              <p className="text-2xl font-bold tabular-nums">{loading || listError ? "—" : value.toLocaleString("en-US")}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <section aria-labelledby="products-title" className="panel overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-4 p-5">
            <div>
              <h2 id="products-title" className="text-xl font-bold tracking-tight">Catalog</h2>
              <p className="mt-0.5 text-sm text-muted">{visibleProducts.length} {visibleProducts.length === 1 ? "product" : "products"}</p>
            </div>
            <label className="flex w-full items-center gap-2 rounded-lg border border-line px-3 focus-within:border-pine sm:w-auto">
              <Search size={16} className="text-muted" aria-hidden />
              <input type="search" aria-label="Search products" placeholder="Search products" value={query}
                onChange={(event) => setQuery(event.target.value)} className="w-full py-2 text-sm outline-none sm:w-40" />
            </label>
          </div>
          <div aria-live="polite" className={message ? "border-t border-line bg-canvas px-5 py-3 text-sm" : "sr-only"}>{message}</div>
          {listError ? (
            <div role="alert" className="flex flex-wrap items-center gap-3 border-t border-line p-5 text-sm">
              <CircleAlert size={17} aria-hidden className="text-red-700" /> {listError}
              <button onClick={reloadProducts} className="button secondary">Retry</button>
            </div>
          ) : (
            <div className="overflow-x-auto border-t border-line">
              <table className="w-full text-left text-sm">
                <thead className="bg-canvas text-muted">
                  <tr>
                    <th scope="col" className="px-5 py-3 font-semibold">Product</th>
                    <th scope="col" className="px-3 py-3 font-semibold">Price</th>
                    <th scope="col" className="px-3 py-3 font-semibold">Stock</th>
                    <th scope="col" className="px-5 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {visibleProducts.map((product) => (
                    <tr key={product._id}>
                      <td className="max-w-60 px-5 py-4">
                        <div className="break-words font-semibold">{product.name}</div>
                        {product.description && <div className="mt-0.5 truncate text-xs text-muted">{product.description}</div>}
                      </td>
                      <td className="px-3 py-4 tabular-nums">{priceFormat.format(product.price)}</td>
                      <td className="px-3 py-4 tabular-nums">
                        <span className={`rounded-full px-2 py-1 text-xs font-semibold ${product.stock ? "bg-mint text-pine" : "bg-amber-100 text-amber-900"}`}>
                          {product.stock}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-1">
                          {deleteId === product._id ? (
                            <>
                              <button type="button" disabled={busy} onClick={removeProduct} className="button bg-red-700 px-2 text-white hover:bg-red-800">Delete</button>
                              <button type="button" disabled={busy} onClick={() => setDeleteId(null)} className="button secondary px-2">Cancel</button>
                            </>
                          ) : (
                            <>
                              <button type="button" disabled={busy} aria-label={`Edit ${product.name}`} onClick={() => editProduct(product._id)} className="button secondary p-2"><Pencil size={15} aria-hidden /></button>
                              <button type="button" disabled={busy} aria-label={`Delete ${product.name}`} onClick={() => setDeleteId(product._id)} className="button p-2 text-red-700 hover:bg-red-50"><Trash2 size={16} aria-hidden /></button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {!visibleProducts.length && <tr><td colSpan={4} className="px-5 py-10 text-center text-muted">
                    {loading ? "Loading products…" : search ? "No products match your search." : "Your catalog is empty. Add a product to get started."}
                  </td></tr>}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section aria-labelledby="form-title" className="panel p-5">
          <h2 id="form-title" className="text-xl font-bold tracking-tight">{editingId ? "Edit product" : "Add product"}</h2>
          <form onSubmit={saveProduct} className="mt-4 space-y-4">
            <fieldset disabled={busy || loading || Boolean(listError)} className="grid gap-4 disabled:opacity-70">
              <label className="block text-sm font-semibold">Product name
                <input id="product-name" className="field" required maxLength={120} value={draft.name}
                  onChange={(event) => setDraft({ ...draft, name: event.target.value })} placeholder="e.g. Canvas tote" />
              </label>
              <label className="block text-sm font-semibold">Description
                <textarea className="field resize-y" rows={3} maxLength={2000} value={draft.description}
                  onChange={(event) => setDraft({ ...draft, description: event.target.value })} placeholder="Optional" />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block text-sm font-semibold">Price (USD)
                  <input className="field" type="number" required min="0" step="any" placeholder="0.00" value={draft.price}
                    onChange={(event) => setDraft({ ...draft, price: event.target.value })} />
                </label>
                <label className="block text-sm font-semibold">Stock
                  <input className="field" type="number" required min="0" step="1" placeholder="0" value={draft.stock}
                    onChange={(event) => setDraft({ ...draft, stock: event.target.value })} />
                </label>
              </div>
              {formError && <p role="alert" className="text-sm text-red-700">{formError}</p>}
              <div className="flex gap-2">
                <button className="button primary flex-1" type="submit">
                  {!editingId && <Plus size={16} aria-hidden />} {busy ? "Working…" : editingId ? "Save changes" : "Add product"}
                </button>
                {editingId && <button type="button" onClick={resetForm} className="button secondary">Cancel</button>}
              </div>
            </fieldset>
          </form>
        </section>
      </div>
    </main>
  );
}
