
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import SucursalesBloque, { Sucursales } from "./branches_list";

const CLAVE = "frija_sucursales_demo";

export default function TablaSucursales() {
  const [sucursales, setSucursales] = useState<Sucursales[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);

  const [sucursalEditar, setSucursalEditar] =
    useState<Sucursales | null>(null);

  const [sucursalEliminar, setSucursalEliminar] =
    useState<number | string | null>(null);

  const [error, setError] = useState("");

  // Cargar registros
  useEffect(() => {
    try {
      const guardadas = JSON.parse(
        localStorage.getItem(CLAVE) || "[]"
      );

      const normalizadas: Sucursales[] = guardadas.map(
        (s: Partial<Sucursales>) => ({
          id: s.id ?? Date.now(),
          nombre: s.nombre ?? "",
          ciudad: s.ciudad ?? s.rol ?? "",
          direccion: s.direccion ?? "",
          telefono: s.telefono ?? "",
          rol: s.ciudad ?? s.rol ?? "",
          activo: s.activo ?? true,
        })
      );

      setSucursales(normalizadas);
    } catch {
      setSucursales([]);
    } finally {
      setCargando(false);
    }
  }, []);

  // Guardar registros
  const guardarSucursales = (lista: Sucursales[]) => {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(lista));
      setSucursales(lista);
      return true;
    } catch {
      setError("No fue posible guardar los cambios.");
      return false;
    }
  };

  // Filtrar resultados
  const termino = busqueda.trim().toLowerCase();

  const sucursalesFiltradas = sucursales.filter((s) =>
    [
      s.nombre,
      s.ciudad,
      s.direccion,
      s.telefono,
    ].some((valor) => valor.toLowerCase().includes(termino))
  );

  // Abrir edición
  const abrirEdicion = (id: number | string) => {
    const encontrada = sucursales.find(
      (s) => String(s.id) === String(id)
    );

    if (encontrada) {
      setSucursalEditar({ ...encontrada });
      setError("");
    }
  };

  // Actualizar sucursal
  const manejarEdicion = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!sucursalEditar) return;

    const nombre = sucursalEditar.nombre.trim();
    const ciudad = sucursalEditar.ciudad.trim();
    const direccion = sucursalEditar.direccion.trim();
    const telefono = sucursalEditar.telefono.trim();

    if (!nombre || !ciudad || !direccion || !telefono) {
      setError("Completa todos los campos.");
      return;
    }

    const duplicada = sucursales.some(
      (s) =>
        String(s.id) !== String(sucursalEditar.id) &&
        s.nombre.toLowerCase() === nombre.toLowerCase() &&
        s.ciudad.toLowerCase() === ciudad.toLowerCase()
    );

    if (duplicada) {
      setError("Ya existe una sucursal con ese nombre en esa ciudad.");
      return;
    }

    const actualizadas = sucursales.map((s) =>
      String(s.id) === String(sucursalEditar.id)
        ? {
            ...sucursalEditar,
            nombre,
            ciudad,
            direccion,
            telefono,
            rol: ciudad,
          }
        : s
    );

    if (guardarSucursales(actualizadas)) {
      setSucursalEditar(null);
    }
  };

  // Cambiar campos del modal
  const manejarCambioEdicion = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    if (!sucursalEditar) return;

    setSucursalEditar({
      ...sucursalEditar,
      [e.target.name]: e.target.value,
    });
  };

  // Eliminar sucursal
  const confirmarEliminacion = () => {
    if (sucursalEliminar === null) return;

    const actualizadas = sucursales.filter(
      (s) => String(s.id) !== String(sucursalEliminar)
    );

    if (guardarSucursales(actualizadas)) {
      setSucursalEliminar(null);
    }
  };

  return (
    <div className="min-h-screen text-white flex flex-col font-sans">
      <main className="flex-1 p-8 max-w-7xl mx-auto w-full">

        {/* Encabezado */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Sucursales
            </h1>

            <p className="text-sm italic text-gray-400 mt-1">
              <Link href="/MainAdmin" className="hover:text-[#d9a441]">
                Inicio
              </Link>
              {" > "}
              <Link
                href="/MainAdmin/AdminResources"
                className="hover:text-[#d9a441]"
              >
                Administración
              </Link>
              {" > Sucursales"}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar sucursal"
              className="w-64 sm:w-80 bg-[#5b645c]/70 text-white placeholder:text-gray-300 placeholder:italic text-sm px-4 py-2 rounded-md border border-gray-700 focus:outline-none focus:border-[#d9a441] transition-colors"
            />

            <Link
              href="/MainAdmin/AdminResources/Branches/New"
              className="bg-[#39423b] hover:bg-[#d9a441] text-gray-200 hover:text-[#120f0d] border border-gray-700 hover:border-[#d9a441] text-sm font-medium px-4 py-2 rounded-md transition-colors"
            >
              + Agregar Sucursal
            </Link>
          </div>
        </div>

        {/* Tabla */}
        <div className="bg-[#2a302b] rounded-xl border border-gray-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#39423b] border-b border-gray-700 text-xs font-medium text-gray-300">
                  <th className="py-3 px-6">Sucursal</th>
                  <th className="py-3 px-6">Ciudad</th>
                  <th className="py-3 px-6">Dirección</th>
                  <th className="py-3 px-6">Teléfono</th>
                  <th className="py-3 px-6">Estado</th>
                  <th className="py-3 px-6">Acciones</th>
                </tr>
              </thead>

              <tbody>
                {cargando ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-sm text-gray-400">
                      Cargando sucursales...
                    </td>
                  </tr>
                ) : sucursales.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 px-6 text-center text-sm text-gray-400">
                      No hay sucursales registradas.
                    </td>
                  </tr>
                ) : sucursalesFiltradas.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 px-6 text-center text-sm text-gray-400">
                      No se encontraron sucursales con "{busqueda}".
                    </td>
                  </tr>
                ) : (
                  sucursalesFiltradas.map((sucursal) => (
                    <SucursalesBloque
                      key={sucursal.id}
                      {...sucursal}
                      onModificar={abrirEdicion}
                      onEliminar={setSucursalEliminar}
                    />
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Modal de modificación */}
      {sucursalEditar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-lg rounded-xl border border-gray-700 bg-[#2a302b] p-6 shadow-2xl">
            <h2 className="mb-6 text-xl font-bold">
              Modificar sucursal
            </h2>

            <form onSubmit={manejarEdicion} className="space-y-4">
              {[
                { name: "nombre", label: "Nombre de la sucursal" },
                { name: "ciudad", label: "Ciudad" },
                { name: "telefono", label: "Teléfono" },
              ].map((campo) => (
                <div key={campo.name}>
                  <label
                    htmlFor={`editar-${campo.name}`}
                    className="block text-sm font-medium text-gray-200 mb-2"
                  >
                    {campo.label}
                  </label>

                  <input
                    id={`editar-${campo.name}`}
                    name={campo.name}
                    value={sucursalEditar[campo.name as keyof Sucursales] as string}
                    onChange={manejarCambioEdicion}
                    className="w-full rounded-lg border border-gray-600 bg-[#4c514d] px-4 py-2.5 text-white outline-none focus:border-[#d9a441]"
                  />
                </div>
              ))}

              <div>
                <label
                  htmlFor="editar-direccion"
                  className="block text-sm font-medium text-gray-200 mb-2"
                >
                  Dirección
                </label>

                <textarea
                  id="editar-direccion"
                  name="direccion"
                  rows={2}
                  value={sucursalEditar.direccion}
                  onChange={manejarCambioEdicion}
                  className="w-full rounded-lg border border-gray-600 bg-[#4c514d] px-4 py-2.5 text-white outline-none focus:border-[#d9a441]"
                />
              </div>

              <label className="flex items-center gap-3 text-sm text-gray-200">
                <input
                  type="checkbox"
                  checked={sucursalEditar.activo}
                  onChange={(e) =>
                    setSucursalEditar({
                      ...sucursalEditar,
                      activo: e.target.checked,
                    })
                  }
                  className="accent-[#d9a441] w-4 h-4"
                />
                Sucursal activa
              </label>

              {error && (
                <p className="text-xs font-medium text-red-400">
                  {error}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setSucursalEditar(null);
                    setError("");
                  }}
                  className="rounded-lg px-5 py-2.5 text-sm text-gray-300 hover:bg-[#39423b]"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="rounded-lg bg-[#d9a441] px-5 py-2.5 text-sm font-semibold text-[#1f2420] hover:bg-[#e3b14f]"
                >
                  Guardar cambios
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de eliminación */}
      {sucursalEliminar !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-xl border border-gray-700 bg-[#2a302b] p-6 shadow-2xl">
            <h2 className="mb-3 text-xl font-bold">
              Eliminar sucursal
            </h2>

            <p className="text-sm text-gray-300">
              ¿Estás seguro de que deseas eliminar esta sucursal?
              Esta acción no se puede deshacer.
            </p>

            <div className="flex justify-end gap-3 mt-6">
              <button
                type="button"
                onClick={() => setSucursalEliminar(null)}
                className="rounded-lg px-5 py-2.5 text-sm text-gray-300 hover:bg-[#39423b]"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={confirmarEliminacion}
                className="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
