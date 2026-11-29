
"use client";

import { useEffect, useState } from "react";

interface Producto {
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

export default function ProductsPage() {
  const [products, setProducts] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProducts() {
      try {
       const response = await fetch("/api/products", {
  cache: "no-store",
});

        if (!response.ok) {
          throw new Error("No fue posible obtener los productos");
        }

        const data = await response.json();
        setProducts(data.products ?? []);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Error al cargar productos"
        );
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, []);

  return (
    <main className="p-8 text-white">
      <h1 className="mb-2 text-3xl font-bold">Productos</h1>
      <p className="mb-6 text-gray-400">
        Catálogo de productos de Frija Brewery
      </p>

      {loading && <p>Cargando productos...</p>}

      {error && <p className="text-red-400">{error}</p>}

      {!loading && !error && (
        <div className="overflow-x-auto rounded-lg border border-gray-700">
          <table className="w-full text-left">
            <thead className="bg-gray-800">
              <tr>
                <th className="p-3">ID</th>
                <th className="p-3">Producto</th>
                <th className="p-3">Marca</th>
                <th className="p-3">Categoría</th>
                <th className="p-3">Presentación</th>
                <th className="p-3">Precio</th>
                <th className="p-3">Estado</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.product_id} className="border-t border-gray-700">
                  <td className="p-3">{product.product_id}</td>
                  <td className="p-3">{product.name}</td>
                  <td className="p-3">{product.brand}</td>
                  <td className="p-3">{product.category}</td>
                  <td className="p-3">
                    {product.presentation} ({product.content_ml} ml)
                  </td>
                  <td className="p-3">
                    ${Number(product.sale_price).toFixed(2)}
                  </td>
                  <td className="p-3">{product.status}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {products.length === 0 && (
            <p className="p-4 text-gray-400">No hay productos registrados.</p>
          )}
        </div>
      )}
    </main>
  );
}
