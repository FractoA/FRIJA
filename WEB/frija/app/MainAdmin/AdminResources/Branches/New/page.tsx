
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

      router.push("/MainAdmin/AdminResources/Branches");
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
              Agregar Sucursal
            </h1>
            <p className="text-xs text-gray-300 mt-1">
              Registra una nueva sucursal de Frija Brewery
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => router.push("/MainAdmin/AdminResources/Branches")}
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

          {/* UBICACIÓN */}
          <section>
            <h2 className="text-xs font-semibold text-[#D9A441]
              mb-5 uppercase tracking-widest">
              Ubicación de la sucursal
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
                placeholder="Ingresa la dirección completa de la sucursal"
                className="w-full bg-[#414944] text-white text-sm
                  px-4 py-3 rounded-xl border border-white/10
                  placeholder:text-gray-400 outline-none
                  focus:border-[#D9A441] focus:ring-1
                  focus:ring-[#D9A441]/30 transition-all resize-none"
                required
              />
            </div>
          </section>

          <div className="border-t border-white/10" />

          {/* ESTADO */}
          <section>
            <h2 className="text-xs font-semibold text-[#D9A441]
              mb-4 uppercase tracking-widest">
              Estado de la sucursal
            </h2>

            <div className="flex items-center justify-between
              bg-[#414944] border border-white/10 rounded-xl px-5 py-4">

              <div>
                <p className="text-sm font-medium text-white">
                  Estado inicial
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  La sucursal estará disponible al registrarse.
                </p>
              </div>

              <span className="flex items-center gap-2 text-xs
                font-semibold text-green-400 bg-green-400/10
                px-4 py-2 rounded-full border border-green-400/20">

                <span className="w-2 h-2 rounded-full bg-green-400" />
                Activa
              </span>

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
                router.push("/MainAdmin/AdminResources/Branches")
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
              + Agregar Sucursal
            </button>

          </div>

        </form>
      </div>
    </div>
  </div>
);

}
