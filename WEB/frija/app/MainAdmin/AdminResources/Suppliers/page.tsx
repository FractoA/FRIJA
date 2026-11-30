
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ProveedorBloque, { Proveedor } from "./suppliers_list";

const STORAGE_KEY = "frija_proveedores_demo";

export default function TablaProveedores() {
  const [busqueda, setBusqueda] = useState("");
  const [proveedores, setProveedores] = useState<Proveedor[]>([]);
  const [cargando, setCargando] = useState(true);
  const [proveedorEditar, setProveedorEditar] = useState<Proveedor | null>(null);
  const [proveedorEliminar, setProveedorEliminar] = useState<Proveedor | null>(null);
  const [mensaje, setMensaje] = useState("");

  useEffect(() => {
    try {
      const registros = localStorage.getItem(STORAGE_KEY);

      if (registros) {
        const datos = JSON.parse(registros);
        if (Array.isArray(datos)) setProveedores(datos);
      }
    } catch (error) {
      console.error("Error al cargar proveedores:", error);
      setProveedores([]);
    } finally {
      setCargando(false);
    }
  }, []);

  const proveedoresFiltrados = proveedores.filter((proveedor) =>
    [
      proveedor.nombre,
      proveedor.contacto,
      proveedor.correo,
      proveedor.telefono,
      proveedor.direccion,
    ].some((dato) =>
      (dato ?? "").toLowerCase().includes(busqueda.toLowerCase())
    )
  );

  const guardarCambios = () => {
    if (!proveedorEditar || !proveedorEditar.nombre.trim() || !proveedorEditar.correo.trim()) {
      setMensaje("El nombre y el correo son obligatorios.");
      return;
    }

    const actualizados = proveedores.map((proveedor) =>
      proveedor.id === proveedorEditar.id ? proveedorEditar : proveedor
    );

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(actualizados));
      setProveedores(actualizados);
      setProveedorEditar(null);
      setMensaje("Proveedor actualizado correctamente.");
    } catch (error) {
      console.error("Error al actualizar proveedor:", error);
      setMensaje("No fue posible guardar los cambios.");
    }
  };

  const eliminarProveedor = () => {
    if (!proveedorEliminar) return;

    const actualizados = proveedores.filter(
      (proveedor) => proveedor.id !== proveedorEliminar.id
    );

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(actualizados));
      setProveedores(actualizados);
      setProveedorEliminar(null);
      setMensaje("Proveedor eliminado correctamente.");
    } catch (error) {
      console.error("Error al eliminar proveedor:", error);
      setMensaje("No fue posible eliminar el proveedor.");
    }
  };

  return (
    <div className="min-h-screen text-white flex flex-col font-sans">
      <main className="flex-1 p-8 max-w-7xl mx-auto w-full">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Proveedores</h1>

            <p className="text-sm italic text-gray-400 mt-1">
              <Link href="/MainAdmin" className="hover:text-[#d9a441]">
                Inicio
              </Link>{" "}
              &gt;{" "}
              <Link
                href="/MainAdmin/AdminResources"
                className="hover:text-[#d9a441]"
              >
                Administración
              </Link>{" "}
              &gt; Proveedores
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar proveedor"
              className="w-64 sm:w-80 bg-[#5b645c]/70 text-white placeholder:text-gray-300 placeholder:italic text-sm px-4 py-2 rounded-md border border-gray-700 focus:outline-none focus:border-[#d9a441]"
            />

            <Link
              href="/MainAdmin/AdminResources/Suppliers/New"
              className="bg-[#39423b] hover:bg-[#d9a441] text-gray-200 hover:text-[#120f0d] border border-gray-700 text-sm font-medium px-4 py-2 rounded-md transition-colors"
            >
              + Agregar Proveedor
            </Link>
          </div>
        </div>

        {mensaje && (
          <p className="mb-4 text-sm text-[#d9a441]">{mensaje}</p>
        )}

        <div className="bg-[#2a302b] rounded-xl border border-gray-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#39423b] border-b border-gray-700 text-xs font-medium text-gray-300">
                  <th className="py-3 px-6">Proveedor</th>
                  <th className="py-3 px-6">Contacto</th>
                  <th className="py-3 px-6">Correo</th>
                  <th className="py-3 px-6">Teléfono</th>
                  <th className="py-3 px-6">Estado</th>
                  <th className="py-3 px-6">Acciones</th>
                </tr>
              </thead>

              <tbody>
                {cargando ? (
                  <tr>
                    <td colSpan={6} className="py-10 px-6 text-center text-sm text-gray-400">
                      Cargando proveedores...
                    </td>
                  </tr>
                ) : proveedoresFiltrados.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 px-6 text-center text-sm text-gray-400">
                      {busqueda
                        ? `No se encontraron proveedores con "${busqueda}".`
                        : "No hay proveedores registrados."}
                    </td>
                  </tr>
                ) : (
                  proveedoresFiltrados.map((proveedor) => (
                    <ProveedorBloque
                      key={proveedor.id}
                      {...proveedor}
                      onModificar={() => setProveedorEditar({ ...proveedor })}
                      onEliminar={() => setProveedorEliminar({ ...proveedor })}
                    />
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {proveedorEditar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-lg rounded-xl border border-gray-700 bg-[#2a302b] p-6 shadow-2xl">
            <h2 className="mb-6 text-xl font-bold">Modificar proveedor</h2>

            <div className="flex flex-col gap-4">
              {(
                ["nombre", "contacto", "correo", "telefono", "direccion"] as const
              ).map((campo) => (
                <div key={campo}>
                  <label className="mb-2 block text-sm text-gray-300">
                    {campo === "nombre"
                      ? "Empresa o proveedor"
                      : campo === "contacto"
                      ? "Nombre del contacto"
                      : campo === "correo"
                      ? "Correo electrónico"
                      : campo === "telefono"
                      ? "Teléfono"
                      : "Dirección"}
                  </label>

                  <input
                    type={campo === "correo" ? "email" : "text"}
                    value={proveedorEditar[campo] ?? ""}
                    onChange={(e) =>
                      setProveedorEditar({
                        ...proveedorEditar,
                        [campo]: e.target.value,
                      })
                    }
                    className="w-full rounded-lg border border-gray-600 bg-[#4c514d] px-4 py-2.5 text-white outline-none focus:border-[#d9a441]"
                  />
                </div>
              ))}

              <label className="flex items-center gap-3 text-sm text-gray-300">
                <input
                  type="checkbox"
                  checked={proveedorEditar.activo}
                  onChange={(e) =>
                    setProveedorEditar({
                      ...proveedorEditar,
                      activo: e.target.checked,
                    })
                  }
                  className="h-4 w-4 accent-[#d9a441]"
                />
                Proveedor activo
              </label>
            </div>

            <div className="mt-8 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setProveedorEditar(null)}
                className="rounded-lg px-5 py-2.5 text-sm text-gray-300 hover:bg-[#39423b]"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={guardarCambios}
                className="rounded-lg bg-[#d9a441] px-5 py-2.5 text-sm font-semibold text-[#1f2420] hover:bg-[#e3b14f]"
              >
                Guardar cambios
              </button>
            </div>
          </div>
        </div>
      )}

      {proveedorEliminar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-xl border border-gray-700 bg-[#2a302b] p-6 shadow-2xl">
            <h2 className="text-xl font-bold mb-3">Eliminar proveedor</h2>

            <p className="text-sm text-gray-300">
              ¿Estás seguro de que deseas eliminar a{" "}
              <strong className="text-white">{proveedorEliminar.nombre}</strong>?
              Esta acción no se puede deshacer.
            </p>

            <div className="mt-8 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setProveedorEliminar(null)}
                className="rounded-lg px-5 py-2.5 text-sm text-gray-300 hover:bg-[#39423b]"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={eliminarProveedor}
                className="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
              >
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
