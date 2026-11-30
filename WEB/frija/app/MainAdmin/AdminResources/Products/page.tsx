
"use client";

import { useCallback, useEffect, useState } from "react";
import ProductsList from "./products_list";
import { getProducts, Producto } from "./products_storage";

export default function ProductsPage() {
  const [products, setProducts] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(true);

  const loadProducts = useCallback(() => {
    setLoading(true);
    setProducts(getProducts());
    setLoading(false);
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  return (
    <ProductsList
      products={products}
      loading={loading}
      error=""
      onRetry={loadProducts}
    />
  );
}
