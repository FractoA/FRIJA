
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function NuevoProveedorPage() {
  const router = useRouter();

  const [formulario, setFormulario] = useState({
    nombre: "",
    contacto: "",
    correo: "",
    telefono: "",
    direccion: "",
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
    const contacto = formulario.contacto.trim();
    const correo = formulario.correo.trim().toLowerCase();
    const telefono = formulario.telefono.trim();
    const direccion = formulario.direccion.trim();

    if (!nombre || !contacto || !correo || !telefono || !direccion) {
      setError("Completa todos los campos.");
      return;
    }

    const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo);

    if (!correoValido) {
      setError("Ingresa un correo electrónico válido.");
      return;
    }

    const clave = "frija_proveedores_demo";

    try {
      const proveedores = JSON.parse(
        localStorage.getItem(clave) || "[]"
      );

      if (
        proveedores.some(
          (p: { correo?: string }) =>
            p.correo?.toLowerCase() === correo
        )
      ) {
        setError("Ya existe un proveedor registrado con ese correo.");
        return;
      }

      const nuevoProveedor = {
        id: Date.now(),
        ...formulario,
        nombre,
        contacto,
        correo,
        telefono,
        direccion,
        activo: true,
      };

      localStorage.setItem(
        clave,
        JSON.stringify([...proveedores, nuevoProveedor])
      );

      router.push("/Inicio/AdminResources/Suppliers");
    } catch {
      setError("No fue posible guardar el proveedor en este navegador.");
    }
  };

  const campos = [
    { name: "nombre", label: "Empresa o proveedor", type: "text" },
    { name: "contacto", label: "Nombre del contacto", type: "text" },
    { name: "correo", label: "Correo electrónico", type: "email" },
    { name: "telefono", label: "Teléfono", type: "tel" },
  ] as const;

  return (
    <div className="min-h-screen text-white flex flex-col font-sans">

      {/* Encabezado */}
      <header className="w-full bg-[#f4f1ec] text-[#1f2420] px-8 py-3.5 border-b border-black/10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl font-light text-[#d9a441]">+</span>
          <h1 className="text-lg font-medium tracking-tight">
            Agregar Proveedor
          </h1>
        </div>

        <div className="text-right">
          <p className="text-sm font-semibold">Admin_User</p>
          <p className="text-xs text-gray-600">Administrador</p>
        </div>
      </header>

      {/* Formulario */}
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
              onClick={() => router.push("/Inicio/AdminResources/Suppliers")}
              className="cursor-pointer hover:text-[#d9a441]"
            >
              Proveedores
            </span>
            {" > Agregar"}
          </p>

          <h2 className="text-2xl font-bold tracking-tight mt-5">
            Información del proveedor
          </h2>

          <p className="text-sm text-gray-400 mt-1">
            Registra los datos de la empresa y su persona de contacto.
          </p>
        </div>

        <form
          onSubmit={manejarEnvio}
          className="flex flex-col gap-10 mt-2"
        >
          {/* Campos principales */}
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

            {/* Dirección */}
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
                placeholder="Ingresa la dirección del proveedor"
                className="w-full bg-[#4c514d] text-white text-sm px-4 py-2.5 rounded-lg border border-transparent focus:border-[#d9a441] focus:outline-none transition-colors resize-none placeholder:text-gray-400"
                required
              />
            </div>

          </div>

          {/* Mensaje de error */}
          {error && (
            <p className="text-xs font-medium text-red-400" role="alert">
              {error}
            </p>
          )}

          {/* Botones */}
          <div className="flex items-center justify-end gap-4 pt-4 border-t border-gray-700">

            <button
              type="button"
              onClick={() =>
                router.push("/Inicio/AdminResources/Suppliers")
              }
              className="rounded-lg px-5 py-2.5 text-sm text-gray-300 hover:bg-[#39423b] transition-colors"
            >
              Cancelar
            </button>

            <button
              type="submit"
              className="bg-[#d9a441] hover:bg-[#e3b14f] text-[#1f2420] font-medium text-sm px-8 py-3 rounded-lg shadow-md transition-colors"
            >
              + Agregar Proveedor
            </button>

          </div>
        </form>
      </main>
    </div>
  );
}
