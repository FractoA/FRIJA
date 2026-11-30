
"use client";

import { useCallback, useEffect, useState } from "react";
import ProductsList, { Producto } from "./products_list";

export default function ProductsPage() {
  const [products, setProducts] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/products", {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("No fue posible obtener los productos.");
      }

      const data = await response.json();

      if (!Array.isArray(data.products)) {
        throw new Error(
          "La respuesta de la API no tiene el formato esperado."
        );
      }

      setProducts(data.products);
    } catch (err) {
      setProducts([]);

      setError(
        err instanceof Error
          ? err.message
          : "Error al cargar productos."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  return (
    <ProductsList
      products={products}
      loading={loading}
      error={error}
      onRetry={loadProducts}
    />
  );
}
