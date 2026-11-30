
import Link from "next/link";
import { notFound } from "next/navigation";

import GraficoVentasTotales, {
  DatoBarraVenta,
  VentaProducto,
} from "../../OverallSales/graph";

import { sucursales } from "../../sucursales";

// Datos de prueba.
// Cada sucursal tiene sus propias ventas.
const datosSucursales: Record<
  string,
  {
    ventasDia: DatoBarraVenta[];
    productos: VentaProducto[];
  }
> = {
  tijuana: {
    ventasDia: [
      { etiqueta: "Lunes", total: 4500 },
      { etiqueta: "Martes", total: 3200 },
      { etiqueta: "Miércoles", total: 5800 },
      { etiqueta: "Jueves", total: 4100 },
      { etiqueta: "Viernes", total: 6200 },
    ],
    productos: [
      { id: 1, nombre: "Producto A", ventasTotales: 50 },
      { id: 2, nombre: "Producto B", ventasTotales: 35 },
      { id: 3, nombre: "Producto C", ventasTotales: 25 },
    ],
  },

  mexicali: {
    ventasDia: [
      { etiqueta: "Lunes", total: 2100 },
      { etiqueta: "Martes", total: 3800 },
      { etiqueta: "Miércoles", total: 2900 },
      { etiqueta: "Jueves", total: 5100 },
      { etiqueta: "Viernes", total: 4300 },
    ],
    productos: [
      { id: 1, nombre: "Producto A", ventasTotales: 30 },
      { id: 2, nombre: "Producto B", ventasTotales: 45 },
      { id: 3, nombre: "Producto C", ventasTotales: 20 },
    ],
  },

  ensenada: {
    ventasDia: [
      { etiqueta: "Lunes", total: 1800 },
      { etiqueta: "Martes", total: 2500 },
      { etiqueta: "Miércoles", total: 3900 },
      { etiqueta: "Jueves", total: 2800 },
      { etiqueta: "Viernes", total: 4600 },
    ],
    productos: [
      { id: 1, nombre: "Producto A", ventasTotales: 20 },
      { id: 2, nombre: "Producto B", ventasTotales: 28 },
      { id: 3, nombre: "Producto C", ventasTotales: 15 },
    ],
  },

  tecate: {
    ventasDia: [
      { etiqueta: "Lunes", total: 1200 },
      { etiqueta: "Martes", total: 1900 },
      { etiqueta: "Miércoles", total: 2300 },
      { etiqueta: "Jueves", total: 1700 },
      { etiqueta: "Viernes", total: 3100 },
    ],
    productos: [
      { id: 1, nombre: "Producto A", ventasTotales: 15 },
      { id: 2, nombre: "Producto B", ventasTotales: 22 },
      { id: 3, nombre: "Producto C", ventasTotales: 10 },
    ],
  },
};

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function VentasSucursalPage({
  params,
}: PageProps) {
  const { slug } = await params;

  // Buscar sucursal por su slug.
  const sucursal = sucursales.find(
    (item) => item.slug === slug
  );

  // Si no existe la sucursal, mostrar página 404.
  if (!sucursal) {
    notFound();
  }

  // Obtener los datos correspondientes.
  const datos = datosSucursales[slug];

  return (
    <div className="w-full">

      {/* TÍTULO Y BREADCRUMB */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">
          Ventas de {sucursal.nombre}
        </h1>

        <p className="text-sm italic text-gray-400 mt-1">
          <Link
            href="/MainAdmin"
            className="hover:text-[#d9a441] transition-colors"
          >
            Inicio
          </Link>
          {" "}&gt;{" "}
          <Link
            href="/MainAdmin/AdminResources"
            className="hover:text-[#d9a441] transition-colors"
          >
            Administración
          </Link>
          {" "}&gt;{" "}
          <span>Reportes</span>
          {" "}&gt;{" "}
          <span>Ventas por Sucursal</span>
          {" "}&gt;{" "}
          <span>{sucursal.nombre}</span>
        </p>
      </div>

      {/* GRÁFICO Y TABLA */}
      <GraficoVentasTotales
        datos={datos?.ventasDia ?? []}
        productos={datos?.productos ?? []}
      />

    </div>
  );
}
