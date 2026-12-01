"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import UsuarioBloque, { Usuario } from "./users_list";

// Dirección de tu API PHP
const API_URL = process.env.NEXT_PUBLIC_API_URL;

// Estructura que devuelve el backend PHP
interface UsuarioAPI {
  user_id: number | string;
  first_name: string;
  paternal_last_name: string;
  maternal_last_name?: string | null;
  email: string;
  role: string;
  status: string;
}

// Estructura de la respuesta HTTP
interface RespuestaAPI {
  status?: string;
  data?: UsuarioAPI[];
  error?: string;
}

export default function TablaUsuarios() {
  const [busqueda, setBusqueda] = useState("");
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [usuarioEditar, setUsuarioEditar] = useState<Usuario | null>(null);
  const [usuarioEliminar, setUsuarioEliminar] = useState<Usuario | null>(null);
  const [mensaje, setMensaje] = useState("");

  // Obtener usuarios desde el backend
  useEffect(() => {
    const cargarUsuarios = async () => {
      try {
        setCargando(true);
        setError("");

        if (!API_URL) {
          throw new Error("No se ha configurado NEXT_PUBLIC_API_URL.");
        }

        // IMPORTANTE: cambia "token" por la clave que realmente
        // utiliza tu sistema de autenticación para guardar el JWT.
        const token = sessionStorage.getItem("token");

        if (!token) {
          throw new Error(
            "No se encontró el token de sesión. Inicia sesión nuevamente."
          );
        }

        const respuesta = await fetch(`${API_URL}/users`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          cache: "no-store",
        });

        const resultado: RespuestaAPI = await respuesta.json();

        if (!respuesta.ok) {
          throw new Error(
            resultado.error || "No se pudieron obtener los usuarios."
          );
        }

        if (!Array.isArray(resultado.data)) {
          throw new Error(
            "La respuesta de la API no contiene una lista de usuarios válida."
          );
        }

        // Adaptar los datos del backend al formato del frontend
        const usuariosAdaptados: Usuario[] = resultado.data.map((user) => ({
          id: user.user_id,
          nombre: [
            user.first_name,
            user.paternal_last_name,
            user.maternal_last_name,
          ]
            .filter(Boolean)
            .join(" "),
          rol: user.role,
          activo: user.status === "ACTIVE",
        }));

        setUsuarios(usuariosAdaptados);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Ocurrió un error al cargar los usuarios."
        );
      } finally {
        setCargando(false);
      }
    };

    cargarUsuarios();
  }, []);

  const usuariosFiltrados = usuarios.filter(
    (usuario) =>
      (usuario.nombre ?? "").toLowerCase().includes(busqueda.toLowerCase()) ||
      (usuario.rol ?? "").toLowerCase().includes(busqueda.toLowerCase())
  );

  // NOTA: por ahora los cambios solo se aplican en pantalla (estado local).
  // Aún no se envían a la base de datos.
  const guardarCambios = () => {
    if (!usuarioEditar || !usuarioEditar.nombre.trim() || !usuarioEditar.rol) {
      setMensaje("El nombre y el rol son obligatorios.");
      return;
    }

    setUsuarios(
      usuarios.map((usuario) =>
        usuario.id === usuarioEditar.id ? usuarioEditar : usuario
      )
    );
    setUsuarioEditar(null);
    setMensaje("Usuario actualizado (solo en pantalla, no se guardó en la base).");
  };

  const eliminarUsuario = () => {
    if (!usuarioEliminar) return;

    setUsuarios(usuarios.filter((usuario) => usuario.id !== usuarioEliminar.id));
    setUsuarioEliminar(null);
    setMensaje("Usuario eliminado (solo en pantalla, no se eliminó de la base).");
  };

  return (
    <div className="min-h-screen text-white flex flex-col font-sans">
      <main className="flex-1 p-8 max-w-7xl mx-auto w-full">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Usuarios</h1>

            <p className="text-sm italic text-gray-400 mt-1">
              <Link href="/MainAdmin" className="hover:text-[#d9a441]">
                Inicio
              </Link>{" "}
              &gt;{" "}
              <Link href="/MainAdmin/AdminResources" className="hover:text-[#d9a441]">
                Administración
              </Link>{" "}
              &gt; Usuarios
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar usuario"
              className="w-64 sm:w-80 bg-[#5b645c]/70 text-white placeholder:text-gray-300 placeholder:italic text-sm px-4 py-2 rounded-md border border-gray-700 focus:outline-none focus:border-[#d9a441]"
            />

            <Link
              href="/MainAdmin/AdminResources/Users/New"
              className="bg-[#39423b] hover:bg-[#d9a441] text-gray-200 hover:text-[#120f0d] border border-gray-700 text-sm font-medium px-4 py-2 rounded-md transition-colors"
            >
              + Agregar Usuario
            </Link>
          </div>
        </div>

        {mensaje && <p className="mb-4 text-sm text-[#d9a441]">{mensaje}</p>}

        <div className="bg-[#2a302b] rounded-xl border border-gray-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#39423b] border-b border-gray-700 text-xs font-medium text-gray-300">
                  <th className="py-3 px-6 w-5/12">Nombre</th>
                  <th className="py-3 px-6 w-4/12">Rol</th>
                  <th className="py-3 px-6 w-3/12">Acciones</th>
                </tr>
              </thead>

              <tbody>
                {cargando ? (
                  <tr>
                    <td colSpan={3} className="py-10 px-6 text-center text-sm text-gray-400">
                      Cargando usuarios...
                    </td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td colSpan={3} className="py-10 px-6 text-center text-sm text-red-400">
                      {error}
                    </td>
                  </tr>
                ) : usuarios.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="py-10 px-6 text-center text-sm text-gray-400">
                      No hay usuarios registrados en la base de datos.
                    </td>
                  </tr>
                ) : usuariosFiltrados.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="py-10 px-6 text-center text-sm text-gray-400">
                      No se encontraron usuarios con &ldquo;{busqueda}&rdquo;.
                    </td>
                  </tr>
                ) : (
                  usuariosFiltrados.map((user) => (
                    <UsuarioBloque
                      key={user.id}
                      id={user.id}
                      nombre={user.nombre}
                      rol={user.rol}
                      activo={user.activo}
                      onModificar={() => setUsuarioEditar({ ...user })}
                      onEliminar={() => setUsuarioEliminar({ ...user })}
                    />
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {usuarioEditar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-lg rounded-xl border border-gray-700 bg-[#2a302b] p-6 shadow-2xl">
            <h2 className="mb-6 text-xl font-bold">Modificar Usuario</h2>

            <div className="flex flex-col gap-4">
              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Nombre completo
                </label>
                <input
                  type="text"
                  value={usuarioEditar.nombre}
                  onChange={(e) =>
                    setUsuarioEditar({ ...usuarioEditar, nombre: e.target.value })
                  }
                  className="w-full rounded-lg border border-gray-600 bg-[#4c514d] px-4 py-2.5 text-white outline-none focus:border-[#d9a441]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">Rol</label>
                <select
                  value={usuarioEditar.rol}
                  onChange={(e) =>
                    setUsuarioEditar({ ...usuarioEditar, rol: e.target.value })
                  }
                  className="w-full rounded-lg border border-gray-600 bg-[#4c514d] px-4 py-2.5 text-white outline-none focus:border-[#d9a441]"
                >
                  <option value="Administrador">Administrador</option>
                  <option value="Gerente">Gerente</option>
                  <option value="Vendedor">Vendedor</option>
                  <option value="Inventario">Inventario</option>
                  <option value="Clientes">Clientes</option>
                </select>
              </div>

              <label className="flex items-center gap-3 text-sm text-gray-300">
                <input
                  type="checkbox"
                  checked={usuarioEditar.activo}
                  onChange={(e) =>
                    setUsuarioEditar({ ...usuarioEditar, activo: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#d9a441]"
                />
                Usuario activo
              </label>
            </div>

            <div className="mt-8 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setUsuarioEditar(null)}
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

      {usuarioEliminar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-xl border border-gray-700 bg-[#2a302b] p-6 shadow-2xl">
            <h2 className="text-xl font-bold mb-3">Eliminar usuario</h2>

            <p className="text-sm text-gray-300">
              ¿Estás seguro de que deseas eliminar a{" "}
              <strong className="text-white">{usuarioEliminar.nombre}</strong>?
              Esta acción no se puede deshacer.
            </p>

            <div className="mt-8 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setUsuarioEliminar(null)}
                className="rounded-lg px-5 py-2.5 text-sm text-gray-300 hover:bg-[#39423b]"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={eliminarUsuario}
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
