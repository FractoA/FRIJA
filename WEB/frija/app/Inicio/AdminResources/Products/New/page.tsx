
"use client";

import { useEffect, useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CatalogItem,
  getCatalog,
  getNextProductId,
  getProducts,
  saveProducts,
} from "../products_storage";

interface ProductForm {
  name: string;
  brand_id: string;
  category_id: string;
  presentation: string;
  content_ml: string;
  alcohol_content: string;
  sale_price: string;
  status: string;
}

const initialForm: ProductForm = {
  name: "",
  brand_id: "",
  category_id: "",
  presentation: "",
  content_ml: "",
  alcohol_content: "",
  sale_price: "",
  status: "ACTIVE",
};

export default function NewProductPage() {
  const router = useRouter();

  const [form, setForm] = useState<ProductForm>(initialForm);
  const [brands, setBrands] = useState<CatalogItem[]>([]);
  const [categories, setCategories] = useState<CatalogItem[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"error" | "info">("error");

  useEffect(() => {
    setBrands(getCatalog("frija_marcas_demo"));
    setCategories(getCatalog("frija_categorias_demo"));
    setCatalogLoading(false);
  }, []);

  const updateField = (
    field: keyof ProductForm,
    value: string
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");

    if (
      !form.name.trim() ||
      !form.brand_id ||
      !form.category_id ||
      !form.presentation.trim() ||
      !form.content_ml ||
      !form.alcohol_content ||
      !form.sale_price
    ) {
      setMessageType("error");
      setMessage("Completa todos los campos obligatorios.");
      return;
    }

    const content = Number(form.content_ml);
    const alcohol = Number(form.alcohol_content);
    const price = Number(form.sale_price);

    if (!Number.isInteger(content) || content <= 0) {
      setMessageType("error");
      setMessage("El contenido debe ser un número entero mayor que cero.");
      return;
    }

    if (
      !Number.isFinite(alcohol) ||
      alcohol < 0 ||
      alcohol > 100
    ) {
      setMessageType("error");
      setMessage("La graduación alcohólica debe estar entre 0 y 100.");
      return;
    }

    if (!Number.isFinite(price) || price <= 0) {
      setMessageType("error");
      setMessage("El precio debe ser mayor que cero.");
      return;
    }

    const selectedBrand = brands.find(
      (brand) => String(brand.id) === form.brand_id
    );

    const selectedCategory = categories.find(
      (category) => String(category.id) === form.category_id
    );

    if (!selectedBrand || !selectedCategory) {
      setMessageType("error");
      setMessage("Selecciona una marca y una categoría válidas.");
      return;
    }

    try {
      const currentProducts = getProducts();

      const newProduct = {
        product_id: getNextProductId(currentProducts),
        name: form.name.trim(),
        brand: selectedBrand.nombre,
        category: selectedCategory.nombre,
        presentation: form.presentation.trim(),
        content_ml: content,
        alcohol_content: alcohol,
        sale_price: price,
        status: form.status,
        brand_id: Number(form.brand_id),
        category_id: Number(form.category_id),
      };

      saveProducts([...currentProducts, newProduct]);

      router.push("/Inicio/AdminResources/Products");
    } catch {
      setMessageType("error");
      setMessage(
        "No fue posible guardar el producto en el almacenamiento local."
      );
    }
  };

  const inputClass =
    "w-full rounded-lg border border-gray-600 bg-[#4c514d] px-4 py-2.5 text-white outline-none focus:border-[#d9a441] placeholder:text-gray-400";

  const labelClass = "mb-2 block text-sm text-gray-300";

  return (
    <main className="min-h-screen p-8 text-white font-sans">
      <div className="mx-auto w-full max-w-5xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">
            Agregar producto
          </h1>

          <p className="mt-1 text-sm italic text-gray-400">
            <Link href="/Inicio" className="hover:text-[#d9a441]">
              Inicio
            </Link>{" "}
            &gt;{" "}
            <Link
              href="/Inicio/AdminResources"
              className="hover:text-[#d9a441]"
            >
              Administración
            </Link>{" "}
            &gt;{" "}
            <Link
              href="/Inicio/AdminResources/Products"
              className="hover:text-[#d9a441]"
            >
              Productos
            </Link>{" "}
            &gt; Agregar producto
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-gray-800 bg-[#2a302b] p-6 sm:p-8"
        >
          <div className="mb-7">
            <h2 className="text-xl font-semibold">
              Información del producto
            </h2>

            <p className="mt-1 text-sm text-gray-400">
              Ingresa los datos correspondientes al nuevo producto.
            </p>
          </div>

          {message && (
            <div
              className={`mb-6 rounded-lg border p-4 text-sm ${
                messageType === "error"
                  ? "border-red-900/60 bg-red-950/30 text-red-300"
                  : "border-yellow-700/50 bg-yellow-950/20 text-yellow-200"
              }`}
            >
              {message}
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className={labelClass}>
                Nombre del producto *
              </label>

              <input
                type="text"
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                placeholder="Ej. Guinness Draught"
                maxLength={150}
                className={inputClass}
                required
              />
            </div>

            <div>
              <label className={labelClass}>Marca *</label>

              <select
                value={form.brand_id}
                onChange={(e) => updateField("brand_id", e.target.value)}
                className={inputClass}
                required
                disabled={catalogLoading || brands.length === 0}
              >
                <option value="">
                  {catalogLoading
                    ? "Cargando marcas..."
                    : "Seleccionar marca"}
                </option>

                {brands.map((brand) => (
                  <option key={brand.id} value={brand.id}>
                    {brand.nombre}
                  </option>
                ))}
              </select>

              {!catalogLoading && brands.length === 0 && (
                <p className="mt-2 text-xs text-yellow-400">
                  No hay marcas activas disponibles en el catálogo.
                </p>
              )}
            </div>

            <div>
              <label className={labelClass}>Categoría *</label>

              <select
                value={form.category_id}
                onChange={(e) =>
                  updateField("category_id", e.target.value)
                }
                className={inputClass}
                required
                disabled={catalogLoading || categories.length === 0}
              >
                <option value="">
                  {catalogLoading
                    ? "Cargando categorías..."
                    : "Seleccionar categoría"}
                </option>

                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.nombre}
                  </option>
                ))}
              </select>

              {!catalogLoading && categories.length === 0 && (
                <p className="mt-2 text-xs text-yellow-400">
                  No hay categorías activas disponibles en el catálogo.
                </p>
              )}
            </div>

            <div>
              <label className={labelClass}>Presentación *</label>

              <input
                type="text"
                value={form.presentation}
                onChange={(e) =>
                  updateField("presentation", e.target.value)
                }
                placeholder="Ej. Botella, Lata, Barril"
                maxLength={100}
                className={inputClass}
                required
              />
            </div>

            <div>
              <label className={labelClass}>
                Contenido (ml) *
              </label>

              <input
                type="number"
                min="1"
                step="1"
                value={form.content_ml}
                onChange={(e) =>
                  updateField("content_ml", e.target.value)
                }
                placeholder="Ej. 355"
                className={inputClass}
                required
              />
            </div>

            <div>
              <label className={labelClass}>
                Graduación alcohólica (%) *
              </label>

              <input
                type="number"
                min="0"
                max="100"
                step="0.01"
                value={form.alcohol_content}
                onChange={(e) =>
                  updateField("alcohol_content", e.target.value)
                }
                placeholder="Ej. 4.2"
                className={inputClass}
                required
              />
            </div>

            <div>
              <label className={labelClass}>
                Precio de venta (MXN) *
              </label>

              <input
                type="number"
                min="0.01"
                step="0.01"
                value={form.sale_price}
                onChange={(e) =>
                  updateField("sale_price", e.target.value)
                }
                placeholder="Ej. 45.00"
                className={inputClass}
                required
              />
            </div>

            <div>
              <label className={labelClass}>Estado *</label>

              <select
                value={form.status}
                onChange={(e) => updateField("status", e.target.value)}
                className={inputClass}
              >
                <option value="ACTIVE">Activo</option>
                <option value="INACTIVE">Inactivo</option>
                <option value="DISCONTINUED">Descontinuado</option>
              </select>
            </div>
          </div>

          <div className="mt-8 flex flex-col-reverse justify-end gap-3 border-t border-gray-700 pt-6 sm:flex-row">
            <Link
              href="/Inicio/AdminResources/Products"
              className="rounded-lg px-5 py-2.5 text-center text-sm text-gray-300 transition-colors hover:bg-[#39423b]"
            >
              Cancelar
            </Link>

            <button
              type="submit"
              disabled={catalogLoading}
              className="rounded-lg bg-[#d9a441] px-5 py-2.5 text-sm font-semibold text-[#1f2420] transition-colors hover:bg-[#e3b14f] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Registrar producto
            </button>
          </div>

          <p className="mt-5 text-xs text-gray-500">
            * Campos obligatorios. Los productos se guardan localmente
            en este navegador como datos de demostración.
          </p>
        </form>
      </div>
    </main>
  );
}
