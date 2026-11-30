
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

      router.push("/MainAdmin/AdminResources/Suppliers");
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
              Agregar Proveedor
            </h1>
            <p className="text-xs text-gray-300 mt-1">
              Registra un nuevo proveedor en el sistema
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => router.push("/MainAdmin/AdminResources/Suppliers")}
          className="w-9 h-9 rounded-lg flex items-center
            justify-center text-gray-300 hover:bg-white/10
            hover:text-white transition-colors text-2xl cursor-pointer"
        >
          ×
        </button>
      </div>

      {/* Contenido desplazable */}
      <div className="overflow-y-auto flex-1">

        <form onSubmit={manejarEnvio} className="p-8 space-y-7">

          {/* INFORMACIÓN GENERAL */}
          <section>
            <h2 className="text-xs font-semibold text-[#D9A441]
              mb-5 uppercase tracking-widest">
              Información general
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

              {campos.map((campo) => (
                <div key={campo.name}>

                  <label
                    htmlFor={campo.name}
                    className="block text-sm font-medium
                      text-gray-200 mb-2"
                  >
                    {campo.label}
                    <span className="text-[#D9A441]"> *</span>
                  </label>

                  <input
                    id={campo.name}
                    name={campo.name}
                    type={campo.type}
                    value={formulario[campo.name]}
                    onChange={manejarCambio}
                    placeholder={`Ingresa ${campo.label.toLowerCase()}`}
                    className="w-full bg-[#414944] text-white text-sm
                      px-4 py-3 rounded-xl border border-white/10
                      placeholder:text-gray-400 outline-none
                      focus:border-[#D9A441] focus:ring-1
                      focus:ring-[#D9A441]/30 transition-all"
                    required
                  />

                </div>
              ))}

            </div>
          </section>

          <div className="border-t border-white/10" />

          {/* DIRECCIÓN */}
          <section>
            <h2 className="text-xs font-semibold text-[#D9A441]
              mb-5 uppercase tracking-widest">
              Ubicación del proveedor
            </h2>

            <div>
              <label
                htmlFor="direccion"
                className="block text-sm font-medium
                  text-gray-200 mb-2"
              >
                Dirección
                <span className="text-[#D9A441]"> *</span>
              </label>

              <textarea
                id="direccion"
                name="direccion"
                value={formulario.direccion}
                onChange={manejarCambio}
                rows={4}
                placeholder="Ingresa la dirección completa del proveedor"
                className="w-full bg-[#414944] text-white text-sm
                  px-4 py-3 rounded-xl border border-white/10
                  placeholder:text-gray-400 outline-none
                  focus:border-[#D9A441] focus:ring-1
                  focus:ring-[#D9A441]/30 transition-all resize-none"
                required
              />
            </div>
          </section>

          {/* MENSAJE DE ERROR */}
          {error && (
            <p
              className="text-sm text-red-300 bg-red-500/10
                border border-red-500/20 rounded-xl p-3"
              role="alert"
            >
              {error}
            </p>
          )}

          {/* BOTONES */}
          <div className="flex flex-col-reverse sm:flex-row
            justify-end items-center gap-3 pt-5
            border-t border-white/10">

            <button
              type="button"
              onClick={() =>
                router.push("/MainAdmin/AdminResources/Suppliers")
              }
              className="w-full sm:w-auto px-6 py-3 text-sm
                font-medium text-gray-300 hover:text-white
                hover:bg-white/5 rounded-xl transition-all cursor-pointer"
            >
              Cancelar
            </button>

            <button
              type="submit"
              className="w-full sm:w-auto px-7 py-3 text-sm
                font-semibold text-[#171A18] bg-[#D9A441]
                hover:bg-[#E3B14F] rounded-xl shadow-md
                hover:shadow-lg transition-all cursor-pointer"
            >
              + Agregar Proveedor
            </button>

          </div>

        </form>
      </div>
    </div>
  </div>
);

}
