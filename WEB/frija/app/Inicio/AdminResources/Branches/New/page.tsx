
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function NuevaSucursalPage() {
  const router = useRouter();

  const [formulario, setFormulario] = useState({
    nombre: "",
    ciudad: "",
    direccion: "",
    telefono: "",
  });

  const [error, setError] = useState("");

  const manejarCambio = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormulario({
      ...formulario,
      [e.target.name]: e.target.value,
    });
  };

  const manejarEnvio = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    const nombre = formulario.nombre.trim();
    const ciudad = formulario.ciudad.trim();
    const direccion = formulario.direccion.trim();
    const telefono = formulario.telefono.trim();

    if (!nombre || !ciudad || !direccion || !telefono) {
      setError("Completa todos los campos.");
      return;
    }

    const clave = "frija_sucursales_demo";

    try {
      const sucursales = JSON.parse(
        localStorage.getItem(clave) || "[]"
      );

      const existe = sucursales.some(
        (s: { nombre?: string; ciudad?: string }) =>
          s.nombre?.toLowerCase() === nombre.toLowerCase() &&
          s.ciudad?.toLowerCase() === ciudad.toLowerCase()
      );

      if (existe) {
        setError("Ya existe una sucursal con ese nombre en esa ciudad.");
        return;
      }

      const nuevaSucursal = {
        id: Date.now(),
        nombre,
        ciudad,
        direccion,
        telefono,
        rol: ciudad,
        activo: true,
        status: "ACTIVE",
      };

      localStorage.setItem(
        clave,
        JSON.stringify([...sucursales, nuevaSucursal])
      );

      router.push("/Inicio/AdminResources/Branches");
    } catch {
      setError("No fue posible guardar la sucursal en este navegador.");
    }
  };

  const campos = [
    { name: "nombre", label: "Nombre de la sucursal", type: "text" },
    { name: "ciudad", label: "Ciudad", type: "text" },
    { name: "telefono", label: "Teléfono", type: "tel" },
  ] as const;

  return (
    <div className="min-h-screen text-white flex flex-col font-sans">
      <header className="w-full bg-[#f4f1ec] text-[#1f2420] px-8 py-3.5 border-b border-black/10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl font-light text-[#d9a441]">+</span>
          <h1 className="text-lg font-medium tracking-tight">
            Agregar Sucursal
          </h1>
        </div>

        <div className="text-right">
          <p className="text-sm font-semibold">Admin_User</p>
          <p className="text-xs text-gray-600">Administrador</p>
        </div>
      </header>

      <main className="flex-1 p-8 max-w-6xl mx-auto w-full flex flex-col">
        <div className="mb-6">
          <p className="text-sm italic text-gray-400">
            <span
              onClick={() => router.push("/Inicio")}
              className="cursor-pointer hover:text-[#d9a441]"
            >
              Inicio
            </span>
            {" > "}
            <span
              onClick={() => router.push("/Inicio/AdminResources")}
              className="cursor-pointer hover:text-[#d9a441]"
            >
              Administración
            </span>
            {" > "}
            <span
              onClick={() => router.push("/Inicio/AdminResources/Branches")}
              className="cursor-pointer hover:text-[#d9a441]"
            >
              Sucursales
            </span>
            {" > Agregar"}
          </p>

          <h2 className="text-2xl font-bold tracking-tight mt-5">
            Información de la sucursal
          </h2>

          <p className="text-sm text-gray-400 mt-1">
            Registra los datos de la nueva sucursal de Frija Brewery.
          </p>
        </div>

        <form onSubmit={manejarEnvio} className="flex flex-col gap-10 mt-2">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-6">
            {campos.map((campo) => (
              <div key={campo.name}>
                <label
                  htmlFor={campo.name}
                  className="block text-sm font-medium text-gray-200 mb-2"
                >
                  {campo.label}
                  <span className="text-[#d9a441]"> *</span>
                </label>

                <input
                  id={campo.name}
                  name={campo.name}
                  type={campo.type}
                  value={formulario[campo.name]}
                  onChange={manejarCambio}
                  placeholder={`Ingresa ${campo.label.toLowerCase()}`}
                  className="w-full bg-[#4c514d] text-white text-sm px-4 py-2.5 rounded-lg border border-transparent focus:border-[#d9a441] focus:outline-none transition-colors placeholder:text-gray-400"
                  required
                />
              </div>
            ))}

            <div className="md:col-span-2">
              <label
                htmlFor="direccion"
                className="block text-sm font-medium text-gray-200 mb-2"
              >
                Dirección
                <span className="text-[#d9a441]"> *</span>
              </label>

              <textarea
                id="direccion"
                name="direccion"
                value={formulario.direccion}
                onChange={manejarCambio}
                rows={3}
                placeholder="Ingresa la dirección de la sucursal"
                className="w-full bg-[#4c514d] text-white text-sm px-4 py-2.5 rounded-lg border border-transparent focus:border-[#d9a441] focus:outline-none transition-colors resize-none placeholder:text-gray-400"
                required
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-gray-200">
              Estado inicial:
            </span>
            <span className="text-xs font-semibold text-green-400 bg-green-400/10 px-3 py-1.5 rounded-full">
              Activa
            </span>
          </div>

          {error && (
            <p className="text-xs font-medium text-red-400" role="alert">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-4 pt-4 border-t border-gray-700">
            <button
              type="button"
              onClick={() =>
                router.push("/Inicio/AdminResources/Branches")
              }
              className="rounded-lg px-5 py-2.5 text-sm text-gray-300 hover:bg-[#39423b] transition-colors"
            >
              Cancelar
            </button>

            <button
              type="submit"
              className="bg-[#d9a441] hover:bg-[#e3b14f] text-[#1f2420] font-medium text-sm px-8 py-3 rounded-lg shadow-md transition-colors"
            >
              + Agregar Sucursal
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
