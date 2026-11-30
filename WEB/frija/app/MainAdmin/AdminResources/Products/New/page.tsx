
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
  <div className="fixed inset-0 z-50 flex items-center justify-center
    bg-black/70 backdrop-blur-sm p-4">

    {/* Ventana flotante */}
    <div className="relative flex flex-col w-full max-w-3xl
      max-h-[90vh] bg-[#29312D] text-white rounded-2xl
      shadow-2xl border border-white/10 overflow-hidden">

      {/* Encabezado */}
      <div className="shrink-0 flex items-center justify-between
        px-8 py-5 bg-[#3B443F] border-b border-white/10">

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#D9A441]
            flex items-center justify-center text-[#171A18] text-2xl">
            +
          </div>

          <div>
            <h1 className="text-xl font-semibold">
              Agregar Producto
            </h1>
            <p className="text-xs text-gray-300 mt-1">
              Registra un nuevo producto en el catálogo
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => router.push("/Inicio/AdminResources/Products")}
          className="w-9 h-9 rounded-lg flex items-center
            justify-center text-gray-300 hover:bg-white/10
            hover:text-white transition-colors text-2xl cursor-pointer"
        >
          ×
        </button>
      </div>

      {/* Contenido desplazable */}
      <div className="overflow-y-auto flex-1">

        <form onSubmit={handleSubmit} className="p-8 space-y-7">

          {/* INFORMACIÓN GENERAL */}
          <section>
            <h2 className="text-xs font-semibold text-[#D9A441]
              mb-5 uppercase tracking-widest">
              Información general
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

              {/* Nombre */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium
                  text-gray-200 mb-2">
                  Nombre del producto
                  <span className="text-[#D9A441]"> *</span>
                </label>

                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  placeholder="Ej. Guinness Draught"
                  maxLength={150}
                  className="w-full bg-[#414944] text-white text-sm
                    px-4 py-3 rounded-xl border border-white/10
                    placeholder:text-gray-400 outline-none
                    focus:border-[#D9A441] focus:ring-1
                    focus:ring-[#D9A441]/30 transition-all"
                  required
                />
              </div>

              {/* Marca */}
              <div>
                <label className="block text-sm font-medium
                  text-gray-200 mb-2">
                  Marca
                  <span className="text-[#D9A441]"> *</span>
                </label>

                <select
                  value={form.brand_id}
                  onChange={(e) => updateField("brand_id", e.target.value)}
                  className="w-full bg-[#414944] text-white text-sm
                    px-4 py-3 rounded-xl border border-white/10
                    outline-none focus:border-[#D9A441]
                    focus:ring-1 focus:ring-[#D9A441]/30
                    transition-all cursor-pointer"
                  required
                  disabled={catalogLoading || brands.length === 0}
                >
                  <option value="" className="bg-[#29312D]">
                    {catalogLoading
                      ? "Cargando marcas..."
                      : "Seleccionar marca"}
                  </option>

                  {brands.map((brand) => (
                    <option
                      key={brand.id}
                      value={brand.id}
                      className="bg-[#29312D]"
                    >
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

              {/* Categoría */}
              <div>
                <label className="block text-sm font-medium
                  text-gray-200 mb-2">
                  Categoría
                  <span className="text-[#D9A441]"> *</span>
                </label>

                <select
                  value={form.category_id}
                  onChange={(e) =>
                    updateField("category_id", e.target.value)
                  }
                  className="w-full bg-[#414944] text-white text-sm
                    px-4 py-3 rounded-xl border border-white/10
                    outline-none focus:border-[#D9A441]
                    focus:ring-1 focus:ring-[#D9A441]/30
                    transition-all cursor-pointer"
                  required
                  disabled={catalogLoading || categories.length === 0}
                >
                  <option value="" className="bg-[#29312D]">
                    {catalogLoading
                      ? "Cargando categorías..."
                      : "Seleccionar categoría"}
                  </option>

                  {categories.map((category) => (
                    <option
                      key={category.id}
                      value={category.id}
                      className="bg-[#29312D]"
                    >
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

            </div>
          </section>

          <div className="border-t border-white/10" />

          {/* PRESENTACIÓN Y CONTENIDO */}
          <section>
            <h2 className="text-xs font-semibold text-[#D9A441]
              mb-5 uppercase tracking-widest">
              Presentación y contenido
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

              {/* Presentación */}
              <div>
                <label className="block text-sm font-medium
                  text-gray-200 mb-2">
                  Presentación
                  <span className="text-[#D9A441]"> *</span>
                </label>

                <input
                  type="text"
                  value={form.presentation}
                  onChange={(e) =>
                    updateField("presentation", e.target.value)
                  }
                  placeholder="Ej. Botella, Lata, Barril"
                  maxLength={100}
                  className="w-full bg-[#414944] text-white text-sm
                    px-4 py-3 rounded-xl border border-white/10
                    placeholder:text-gray-400 outline-none
                    focus:border-[#D9A441] focus:ring-1
                    focus:ring-[#D9A441]/30 transition-all"
                  required
                />
              </div>

              {/* Contenido */}
              <div>
                <label className="block text-sm font-medium
                  text-gray-200 mb-2">
                  Contenido (ml)
                  <span className="text-[#D9A441]"> *</span>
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
                  className="w-full bg-[#414944] text-white text-sm
                    px-4 py-3 rounded-xl border border-white/10
                    placeholder:text-gray-400 outline-none
                    focus:border-[#D9A441] focus:ring-1
                    focus:ring-[#D9A441]/30 transition-all"
                  required
                />
              </div>

              {/* Graduación alcohólica */}
              <div>
                <label className="block text-sm font-medium
                  text-gray-200 mb-2">
                  Graduación alcohólica (%)
                  <span className="text-[#D9A441]"> *</span>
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
                  className="w-full bg-[#414944] text-white text-sm
                    px-4 py-3 rounded-xl border border-white/10
                    placeholder:text-gray-400 outline-none
                    focus:border-[#D9A441] focus:ring-1
                    focus:ring-[#D9A441]/30 transition-all"
                  required
                />
              </div>

            </div>
          </section>

          <div className="border-t border-white/10" />

          {/* PRECIO Y ESTADO */}
          <section>
            <h2 className="text-xs font-semibold text-[#D9A441]
              mb-5 uppercase tracking-widest">
              Precio y disponibilidad
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

              {/* Precio */}
              <div>
                <label className="block text-sm font-medium
                  text-gray-200 mb-2">
                  Precio de venta (MXN)
                  <span className="text-[#D9A441]"> *</span>
                </label>

                <div className="relative">
                  <span className="absolute left-4 top-1/2
                    -translate-y-1/2 text-gray-400 text-sm">
                    $
                  </span>

                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={form.sale_price}
                    onChange={(e) =>
                      updateField("sale_price", e.target.value)
                    }
                    placeholder="45.00"
                    className="w-full bg-[#414944] text-white text-sm
                      pl-9 pr-4 py-3 rounded-xl border border-white/10
                      placeholder:text-gray-400 outline-none
                      focus:border-[#D9A441] focus:ring-1
                      focus:ring-[#D9A441]/30 transition-all"
                    required
                  />
                </div>
              </div>

              {/* Estado */}
              <div>
                <label className="block text-sm font-medium
                  text-gray-200 mb-2">
                  Estado
                  <span className="text-[#D9A441]"> *</span>
                </label>

                <select
                  value={form.status}
                  onChange={(e) => updateField("status", e.target.value)}
                  className="w-full bg-[#414944] text-white text-sm
                    px-4 py-3 rounded-xl border border-white/10
                    outline-none focus:border-[#D9A441]
                    focus:ring-1 focus:ring-[#D9A441]/30
                    transition-all cursor-pointer"
                >
                  <option value="ACTIVE" className="bg-[#29312D]">
                    Activo
                  </option>
                  <option value="INACTIVE" className="bg-[#29312D]">
                    Inactivo
                  </option>
                  <option value="DISCONTINUED" className="bg-[#29312D]">
                    Descontinuado
                  </option>
                </select>
              </div>

            </div>
          </section>

          {/* MENSAJE */}
          {message && (
            <div
              className={`rounded-xl border p-4 text-sm ${
                messageType === "error"
                  ? "border-red-500/20 bg-red-500/10 text-red-300"
                  : "border-yellow-500/20 bg-yellow-500/10 text-yellow-200"
              }`}
            >
              {message}
            </div>
          )}

          {/* BOTONES */}
          <div className="flex flex-col-reverse sm:flex-row
            justify-end items-center gap-3 pt-5
            border-t border-white/10">

            <Link
              href="/Inicio/AdminResources/Products"
              className="w-full sm:w-auto px-6 py-3 text-sm
                font-medium text-gray-300 text-center
                hover:text-white hover:bg-white/5
                rounded-xl transition-all"
            >
              Cancelar
            </Link>

            <button
              type="submit"
              disabled={catalogLoading}
              className="w-full sm:w-auto px-7 py-3 text-sm
                font-semibold text-[#171A18] bg-[#D9A441]
                hover:bg-[#E3B14F] rounded-xl shadow-md
                hover:shadow-lg transition-all
                disabled:cursor-not-allowed disabled:opacity-50"
            >
              + Registrar producto
            </button>

          </div>

          <p className="text-xs text-gray-500">
            * Campos obligatorios. Los productos se guardan localmente
            en este navegador como datos de demostración.
          </p>

        </form>
      </div>
    </div>
  </div>
);

}
