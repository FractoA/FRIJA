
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
  brand_id?: number;
  category_id?: number;
}

export interface CatalogItem {
  id: number | string;
  nombre: string;
  activo: boolean;
}

const PRODUCTS_KEY = "frija_productos_demo";

export function getProducts(): Producto[] {
  if (typeof window === "undefined") return [];

  try {
    const stored = localStorage.getItem(PRODUCTS_KEY);
    if (!stored) return [];

    const parsed: unknown = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveProducts(products: Producto[]): void {
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
}

export function getCatalog(key: string): CatalogItem[] {
  if (typeof window === "undefined") return [];

  try {
    const stored = localStorage.getItem(key);
    if (!stored) return [];

    const parsed: unknown = JSON.parse(stored);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (item): item is CatalogItem =>
        item !== null &&
        typeof item === "object" &&
        "id" in item &&
        "nombre" in item &&
        typeof item.nombre === "string" &&
        "activo" in item &&
        item.activo === true
    );
  } catch {
    return [];
  }
}

export function getNextProductId(products: Producto[]): number {
  return products.length
    ? Math.max(...products.map((product) => product.product_id)) + 1
    : 1;
}
