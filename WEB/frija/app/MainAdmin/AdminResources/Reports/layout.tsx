
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface SucursalItem {
  slug: string;
  nombre: string;
}

// Sucursales de ejemplo
const sucursales: SucursalItem[] = [
  { slug: "tijuana", nombre: "Tijuana" },
  { slug: "mexicali", nombre: "Mexicali" },
  { slug: "ensenada", nombre: "Ensenada" },
  { slug: "tecate", nombre: "Tecate" },
];

interface ReportesLayoutProps {
  children: React.ReactNode;
}

export default function ReportesLayout({
  children,
}: ReportesLayoutProps) {
  const pathname = usePathname();
  const [desplegado, setDesplegado] = useState(true);

  const basePath = "/MainAdmin/AdminResources/Reports";

  const esTotales = pathname.startsWith(
    `${basePath}/OverallSales`
  );

  const esSucursal = pathname.startsWith(
    `${basePath}/BranchSales`
  );

  return (
    <div className="min-h-screen text-white flex flex-col font-sans">
      <div className="flex-1 p-8 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">

        {/* MENÚ DE NAVEGACIÓN */}
        <aside className="lg:col-span-3 flex flex-col gap-3 pt-2">

          {/* VENTAS TOTALES */}
          <Link
            href={`${basePath}/OverallSales`}
            className={`text-sm font-medium transition-colors ${
              esTotales
                ? "text-[#d9a441]"
                : "text-gray-300 hover:text-white"
            }`}
          >
            &gt; Ventas Totales
          </Link>

          {/* VENTAS POR SUCURSAL */}
          <div className="flex flex-col gap-2">

            <button
              type="button"
              onClick={() => setDesplegado((prev) => !prev)}
              aria-expanded={desplegado}
              className={`flex items-center justify-between text-left text-sm font-medium transition-colors cursor-pointer ${
                esSucursal
                  ? "text-[#d9a441]"
                  : "text-gray-200 hover:text-white"
              }`}
            >
              <span>&gt; Ventas Por Sucursal</span>

              <span
                className={`transition-transform duration-200 ${
                  desplegado ? "rotate-180" : ""
                }`}
              >
                ▼
              </span>
            </button>

            {/* LISTA DE SUCURSALES */}
            <div
              className={`grid transition-all duration-300 ${
                desplegado
                  ? "grid-rows-[1fr] opacity-100"
                  : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <div className="flex flex-col gap-2 pl-5 pt-2">

                  {sucursales.map((suc) => {
                    const href = `${basePath}/BranchSales/${suc.slug}`;
                    const activa = pathname === href;

                    return (
                      <Link
                        key={suc.slug}
                        href={href}
                        className={`text-sm transition-colors ${
                          activa
                            ? "text-[#d9a441] font-medium"
                            : "text-gray-300 hover:text-white"
                        }`}
                      >
                        &gt; {suc.nombre}
                      </Link>
                    );
                  })}

                </div>
              </div>
            </div>

          </div>
        </aside>

        {/* CONTENIDO DEL REPORTE */}
        <section className="lg:col-span-9 w-full">
          {children}
        </section>

      </div>
    </div>
  );
}
