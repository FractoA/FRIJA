
"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

export interface Producto {
  product_id: number;
  name: string;
  brand: string;
  category: string;
  presentation: string;
  content_ml: number;
  alcohol_content: number;
  sale_price: number;
  status: string;
}

interface ProductsListProps {
  products: Producto[];
  loading: boolean;
  error: string;
  onRetry: () => void;
}

export default function ProductsList({
  products,
  loading,
  error,
  onRetry,
}: ProductsListProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const filteredProducts = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesSearch = [
        product.name,
        product.brand,
        product.category,
        product.presentation,
        String(product.product_id),
      ].some((value) =>
        (value ?? "").toLowerCase().includes(normalizedSearch)
      );

      const matchesStatus =
        statusFilter === "ALL" ||
        product.status?.toUpperCase() === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [products, search, statusFilter]);

  const formatPrice = (price: number) =>
    Number(price).toLocaleString("es-MX", {
      style: "currency",
      currency: "MXN",
    });

  return (
    <div className="min-h-screen text-white flex flex-col font-sans">
      <main className="flex-1 p-8 max-w-7xl mx-auto w-full">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Productos
            </h1>

            <div className="mb-8">
          <p className="text-sm italic text-gray-400 mt-1">
            <Link href="/MainAdmin" className="hover:text-[#d9a441] transition-colors">
              Inicio
            </Link>{" "}
            <Link href="/MainAdmin/AdminResources" className="hover:text-[#d9a441] transition-colors">
              &gt; Administración
            </Link>{" "}
            &gt; Productos
          </p>
        </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar producto"
              className="w-64 sm:w-80 bg-[#5b645c]/70 text-white placeholder:text-gray-300 placeholder:italic text-sm px-4 py-2 rounded-md border border-gray-700 focus:outline-none focus:border-[#d9a441]"
            />

            <a
              href="/MainAdmin/AdminResources/Products/New"
              className="bg-[#39423b] hover:bg-[#d9a441] text-gray-200 hover:text-[#120f0d] border border-gray-700 text-sm font-medium px-4 py-2 rounded-md transition-colors"
            >
              + Agregar Producto
            </a>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-400">
              Estado:
            </label>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-[#39423b] border border-gray-700 rounded-md px-3 py-2 text-sm text-gray-200 outline-none focus:border-[#d9a441]"
            >
              <option value="ALL">Todos</option>
              <option value="ACTIVE">Activos</option>
              <option value="INACTIVE">Inactivos</option>
              <option value="DISCONTINUED">Descontinuados</option>
            </select>
          </div>

          <p className="text-sm text-gray-400">
            {filteredProducts.length} de {products.length} productos
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-lg border border-red-900/60 bg-red-950/30 p-4">
            <p className="text-sm text-red-300">{error}</p>

            <button
              type="button"
              onClick={onRetry}
              className="mt-3 text-sm font-medium text-[#d9a441] hover:text-[#e3b14f]"
            >
              Reintentar consulta
            </button>
          </div>
        )}

        <div className="bg-[#2a302b] rounded-xl border border-gray-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#39423b] border-b border-gray-700 text-xs font-medium text-gray-300">
                  <th className="py-3 px-5">ID</th>
                  <th className="py-3 px-5">Producto</th>
                  <th className="py-3 px-5">Marca</th>
                  <th className="py-3 px-5">Categoría</th>
                  <th className="py-3 px-5">Presentación</th>
                  <th className="py-3 px-5">Contenido</th>
                  <th className="py-3 px-5">Precio</th>
                  <th className="py-3 px-5">Estado</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="py-10 px-6 text-center text-sm text-gray-400"
                    >
                      Cargando productos...
                    </td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="py-10 px-6 text-center text-sm text-gray-400"
                    >
                      No fue posible cargar el catálogo.
                    </td>
                  </tr>
                ) : filteredProducts.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="py-10 px-6 text-center text-sm text-gray-400"
                    >
                      {search || statusFilter !== "ALL"
                        ? "No se encontraron productos con esos criterios."
                        : "No hay productos registrados."}
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((product) => {
                    const status = product.status?.toUpperCase();

                    return (
                      <tr
                        key={product.product_id}
                        className={`border-b border-gray-800/80 transition-colors ${
                          status === "ACTIVE"
                            ? "bg-[#323933] hover:bg-[#3a423b]"
                            : "bg-[#432c2d] hover:bg-[#4e3435]"
                        }`}
                      >
                        <td className="py-3.5 px-5 text-sm text-gray-400">
                          #{product.product_id}
                        </td>

                        <td className="py-3.5 px-5">
                          <span className="text-sm font-medium text-gray-100">
                            {product.name}
                          </span>
                        </td>

                        <td className="py-3.5 px-5 text-sm text-gray-300">
                          {product.brand}
                        </td>

                        <td className="py-3.5 px-5 text-sm text-gray-300">
                          {product.category}
                        </td>

                        <td className="py-3.5 px-5 text-sm text-gray-300">
                          {product.presentation}
                        </td>

                        <td className="py-3.5 px-5 text-sm text-gray-300">
                          {product.content_ml} ml
                        </td>

                        <td className="py-3.5 px-5 text-sm text-gray-300 whitespace-nowrap">
                          {formatPrice(product.sale_price)}
                        </td>

                        <td className="py-3.5 px-5">
                          <span
                            className={`text-xs font-semibold ${
                              status === "ACTIVE"
                                ? "text-green-400"
                                : status === "INACTIVE"
                                ? "text-red-400"
                                : "text-yellow-400"
                            }`}
                          >
                            {status === "ACTIVE"
                              ? "Activo"
                              : status === "INACTIVE"
                              ? "Inactivo"
                              : status === "DISCONTINUED"
                              ? "Descontinuado"
                              : product.status || "Sin estado"}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
