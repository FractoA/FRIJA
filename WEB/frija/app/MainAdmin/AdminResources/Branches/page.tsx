"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import SucursalesBloque, { Sucursales } from "./branches_list";
import { API_URL, authHeaders, clearSession, getToken } from "@/lib/auth";

// Estructura que devuelve GET /branches
interface SucursalAPI {
  branch_id: number;
  name: string;
  city: string;
  address: string;
  phone: string | null;
  status: string;
}

// AJUSTAR: valores de "status" que usa tu base de datos.
const STATUS_ACTIVO = "active";
const STATUS_INACTIVO = "inactive";

const esActivo = (status: string) =>
  ["active", "activo", "1", "true"].includes(status.trim().toLowerCase());

export default function TablaSucursales() {
  const router = useRouter();

  const [sucursales, setSucursales] = useState<Sucursales[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");

  const [sucursalEditar, setSucursalEditar] =
    useState<Sucursales | null>(null);

  const [sucursalEliminar, setSucursalEliminar] =
    useState<number | string | null>(null);

  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);

  // Cargar registros desde la API
  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.replace("/");
      return;
    }

    const controller = new AbortController();

    fetch(`${API_URL}/branches`, {
      headers: authHeaders(token),
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (respuesta) => {
        if (respuesta.status === 401) {
          clearSession();
          router.replace("/");
          return;
        }

        const resultado = await respuesta.json();

        if (!respuesta.ok || !Array.isArray(resultado.data)) {
          throw new Error(
            resultado.error || "No se pudieron obtener las sucursales."
          );
        }

        setSucursales(
          (resultado.data as SucursalAPI[]).map((s) => ({
            id: s.branch_id,
            nombre: s.name,
            ciudad: s.city,
            direccion: s.address,
            telefono: s.phone ?? "",
            rol: s.city,
            activo: esActivo(s.status),
          }))
        );
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setErrorCarga(
          err instanceof Error
            ? err.message
            : "Ocurrió un error al cargar las sucursales."
        );
      })
      .finally(() => setCargando(false));

    return () => controller.abort();
  }, [router]);

  // Petición autenticada para modificar / eliminar
  const peticion = async (
    ruta: string,
    method: "PUT" | "DELETE",
    body?: unknown
  ) => {
    const token = getToken();
    if (!token) {
      router.replace("/");
      throw new Error("Sesión expirada.");
    }

    const respuesta = await fetch(`${API_URL}${ruta}`, {
      method,
      headers: {
        ...authHeaders(token),
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });

    if (respuesta.status === 401) {
      clearSession();
      router.replace("/");
      throw new Error("Sesión expirada.");
    }

    if (!respuesta.ok) {
      const resultado = await respuesta.json().catch(() => ({}));
      throw new Error(
        resultado.error || "No fue posible guardar los cambios."
      );
    }
  };

  // Filtrar resultados
  const termino = busqueda.trim().toLowerCase();

  const sucursalesFiltradas = sucursales.filter((s) =>
    [s.nombre, s.ciudad, s.direccion, s.telefono].some((valor) =>
      valor.toLowerCase().includes(termino)
    )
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
  const manejarEdicion = async (e: React.FormEvent<HTMLFormElement>) => {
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

    setGuardando(true);

    try {
      await peticion(`/branches/${sucursalEditar.id}`, "PUT", {
        name: nombre,
        city: ciudad,
        address: direccion,
        phone: telefono,
        status: sucursalEditar.activo ? STATUS_ACTIVO : STATUS_INACTIVO,
      });

      setSucursales((actuales) =>
        actuales.map((s) =>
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
        )
      );

      setSucursalEditar(null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible guardar los cambios."
      );
    } finally {
      setGuardando(false);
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
  const confirmarEliminacion = async () => {
    if (sucursalEliminar === null) return;

    setGuardando(true);
    setError("");

    try {
      await peticion(`/branches/${sucursalEliminar}`, "DELETE");

      setSucursales((actuales) =>
        actuales.filter((s) => String(s.id) !== String(sucursalEliminar))
      );
      setSucursalEliminar(null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible eliminar la sucursal."
      );
    } finally {
      setGuardando(false);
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
                ) : errorCarga ? (
                  <tr>
                    <td colSpan={6} className="py-10 px-6 text-center text-sm text-red-400">
                      {errorCarga}
                    </td>
                  </tr>
                ) : sucursales.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 px-6 text-center text-sm text-gray-400">
                      No hay sucursales registradas en la base de datos.
                    </td>
                  </tr>
                ) : sucursalesFiltradas.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 px-6 text-center text-sm text-gray-400">
                      No se encontraron sucursales con &quot;{busqueda}&quot;.
                    </td>
                  </tr>
                ) : (
                  sucursalesFiltradas.map((sucursal) => (
                    <SucursalesBloque
                      key={sucursal.id}
                      {...sucursal}
                      onModificar={abrirEdicion}
                      onEliminar={(id: number | string) => {
                        setError("");
                        setSucursalEliminar(id);
                      }}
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
                    disabled={guardando}
                    className="w-full rounded-lg border border-gray-600 bg-[#4c514d] px-4 py-2.5 text-white outline-none focus:border-[#d9a441] disabled:opacity-60"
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
                  disabled={guardando}
                  className="w-full rounded-lg border border-gray-600 bg-[#4c514d] px-4 py-2.5 text-white outline-none focus:border-[#d9a441] disabled:opacity-60"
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
                  disabled={guardando}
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
                  disabled={guardando}
                  onClick={() => {
                    setSucursalEditar(null);
                    setError("");
                  }}
                  className="rounded-lg px-5 py-2.5 text-sm text-gray-300 hover:bg-[#39423b] disabled:opacity-50"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={guardando}
                  className="rounded-lg bg-[#d9a441] px-5 py-2.5 text-sm font-semibold text-[#1f2420] hover:bg-[#e3b14f] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {guardando ? "Guardando..." : "Guardar cambios"}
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

            {error && (
              <p className="mt-3 text-xs font-medium text-red-400">
                {error}
              </p>
            )}

            <div className="flex justify-end gap-3 mt-6">
              <button
                type="button"
                disabled={guardando}
                onClick={() => {
                  setSucursalEliminar(null);
                  setError("");
                }}
                className="rounded-lg px-5 py-2.5 text-sm text-gray-300 hover:bg-[#39423b] disabled:opacity-50"
              >
                Cancelar
              </button>

              <button
                type="button"
                disabled={guardando}
                onClick={confirmarEliminacion}
                className="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {guardando ? "Eliminando..." : "Eliminar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
