
"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";

const STORAGE_KEY = "frija_usuarios_demo";

const ROLES_DISPONIBLES = [
  "Administrador",
  "Gerente",
  "Vendedor",
  "Inventario",
  "Clientes",
];

export default function AgregarUsuarioPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    nombre: "",
    apellidoPaterno: "",
    apellidoMaterno: "",
    correo: "",
    telefono: "",
    contrasena: "",
    rol: "",
  });

  const [rolAbierto, setRolAbierto] = useState(false);
  const [feedback, setFeedback] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function manejarClicFuera(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setRolAbierto(false);
      }
    }

    document.addEventListener("mousedown", manejarClicFuera);
    return () => document.removeEventListener("mousedown", manejarClicFuera);
  }, []);

  const handleChange = (campo: keyof typeof form, valor: string) => {
    setForm((prev) => ({ ...prev, [campo]: valor }));
    setFeedback("");
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFeedback("");

    if (
      !form.nombre.trim() ||
      !form.apellidoPaterno.trim() ||
      !form.correo.trim() ||
      !form.rol
    ) {
      setFeedback("Completa todos los campos obligatorios.");
      return;
    }

    try {
      const registros = localStorage.getItem(STORAGE_KEY);
      const usuarios = registros ? JSON.parse(registros) : [];

      if (!Array.isArray(usuarios)) {
        throw new Error("Formato de usuarios no válido.");
      }

      const correoExiste = usuarios.some(
        (usuario: { correo?: string }) =>
          usuario.correo?.toLowerCase() === form.correo.trim().toLowerCase()
      );

      if (correoExiste) {
        setFeedback("Ya existe un usuario registrado con ese correo.");
        return;
      }

      const nombreCompleto = [
        form.nombre.trim(),
        form.apellidoPaterno.trim(),
        form.apellidoMaterno.trim(),
      ]
        .filter(Boolean)
        .join(" ");

      const nuevoUsuario = {
        id: Date.now(),
        nombre: nombreCompleto,
        rol: form.rol,
        activo: true,
        correo: form.correo.trim(),
        telefono: form.telefono.trim(),
      };

      usuarios.push(nuevoUsuario);

      localStorage.setItem(STORAGE_KEY, JSON.stringify(usuarios));

      router.push("/MainAdmin/AdminResources/Users");
    } catch (error) {
      console.error("Error al registrar usuario:", error);
      setFeedback("No fue posible guardar el usuario en este navegador.");
    }
  };

  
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
              Agregar Usuario
            </h1>
            <p className="text-xs text-gray-300 mt-1">
              Registra un nuevo usuario en el sistema
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => router.back()}
          className="w-9 h-9 rounded-lg flex items-center
            justify-center text-gray-300 hover:bg-white/10
            hover:text-white transition-colors text-2xl cursor-pointer"
        >
          ×
        </button>
      </div>

      {/* Contenido desplazable */}
      <div className="overflow-y-auto flex-1">

        <form onSubmit={handleSubmit} className="p-8 space-y-7">

          {/* DATOS PERSONALES */}
          <section>
            <h2 className="text-xs font-semibold text-[#D9A441]
              mb-5 uppercase tracking-widest">
              Datos personales
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

              <div>
                <label className="block text-sm font-medium
                  text-gray-200 mb-2">
                  Nombre <span className="text-[#D9A441]">*</span>
                </label>

                <input
                  type="text"
                  required
                  value={form.nombre}
                  onChange={(e) => handleChange("nombre", e.target.value)}
                  placeholder="Nombre"
                  className="w-full bg-[#414944] text-white text-sm
                    px-4 py-3 rounded-xl border border-white/10
                    placeholder:text-gray-400 outline-none
                    focus:border-[#D9A441] focus:ring-1
                    focus:ring-[#D9A441]/30 transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-medium
                  text-gray-200 mb-2">
                  Apellido Paterno <span className="text-[#D9A441]">*</span>
                </label>

                <input
                  type="text"
                  required
                  value={form.apellidoPaterno}
                  onChange={(e) =>
                    handleChange("apellidoPaterno", e.target.value)
                  }
                  placeholder="Apellido paterno"
                  className="w-full bg-[#414944] text-white text-sm
                    px-4 py-3 rounded-xl border border-white/10
                    placeholder:text-gray-400 outline-none
                    focus:border-[#D9A441] focus:ring-1
                    focus:ring-[#D9A441]/30 transition-all"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium
                  text-gray-200 mb-2">
                  Apellido Materno
                </label>

                <input
                  type="text"
                  value={form.apellidoMaterno}
                  onChange={(e) =>
                    handleChange("apellidoMaterno", e.target.value)
                  }
                  placeholder="Apellido materno"
                  className="w-full bg-[#414944] text-white text-sm
                    px-4 py-3 rounded-xl border border-white/10
                    placeholder:text-gray-400 outline-none
                    focus:border-[#D9A441] focus:ring-1
                    focus:ring-[#D9A441]/30 transition-all"
                />
              </div>

            </div>
          </section>

          <div className="border-t border-white/10" />

          {/* INFORMACIÓN DE CONTACTO */}
          <section>
            <h2 className="text-xs font-semibold text-[#D9A441]
              mb-5 uppercase tracking-widest">
              Información de contacto
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

              <div>
                <label className="block text-sm font-medium
                  text-gray-200 mb-2">
                  Correo <span className="text-[#D9A441]">*</span>
                </label>

                <input
                  type="email"
                  required
                  value={form.correo}
                  onChange={(e) => handleChange("correo", e.target.value)}
                  placeholder="correo@ejemplo.com"
                  className="w-full bg-[#414944] text-white text-sm
                    px-4 py-3 rounded-xl border border-white/10
                    placeholder:text-gray-400 outline-none
                    focus:border-[#D9A441] focus:ring-1
                    focus:ring-[#D9A441]/30 transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-medium
                  text-gray-200 mb-2">
                  Teléfono
                </label>

                <input
                  type="tel"
                  value={form.telefono}
                  onChange={(e) => handleChange("telefono", e.target.value)}
                  placeholder="Número de teléfono"
                  className="w-full bg-[#414944] text-white text-sm
                    px-4 py-3 rounded-xl border border-white/10
                    placeholder:text-gray-400 outline-none
                    focus:border-[#D9A441] focus:ring-1
                    focus:ring-[#D9A441]/30 transition-all"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium
                  text-gray-200 mb-2">
                  Contraseña
                </label>

                <input
                  type="password"
                  value={form.contrasena}
                  onChange={(e) => handleChange("contrasena", e.target.value)}
                  placeholder="Contraseña"
                  className="w-full bg-[#414944] text-white text-sm
                    px-4 py-3 rounded-xl border border-white/10
                    placeholder:text-gray-400 outline-none
                    focus:border-[#D9A441] focus:ring-1
                    focus:ring-[#D9A441]/30 transition-all"
                />
              </div>

            </div>
          </section>

          <div className="border-t border-white/10" />

          {/* PERMISOS Y ACCESO */}
          <section>
            <h2 className="text-xs font-semibold text-[#D9A441]
              mb-5 uppercase tracking-widest">
              Permisos y acceso
            </h2>

            <div className="relative" ref={dropdownRef}>

              <label className="block text-sm font-medium
                text-gray-200 mb-2">
                Rol <span className="text-[#D9A441]">*</span>
              </label>

              <button
                type="button"
                onClick={() => setRolAbierto((prev) => !prev)}
                className="w-full bg-[#414944] text-white text-sm
                  px-4 py-3 rounded-xl border border-white/10
                  flex items-center justify-between
                  hover:border-[#D9A441] transition-all cursor-pointer"
              >
                <span className={form.rol ? "text-white" : "text-gray-400"}>
                  {form.rol || "Seleccionar un rol"}
                </span>

                <span className="text-[#D9A441]">
                  {rolAbierto ? "▲" : "▼"}
                </span>
              </button>

              {rolAbierto && (
                <div className="absolute top-full left-0 mt-2
                  w-full bg-[#3B443F] border border-white/10
                  rounded-xl shadow-2xl overflow-hidden z-40">

                  {ROLES_DISPONIBLES.map((rolItem) => (
                    <button
                      key={rolItem}
                      type="button"
                      onClick={() => {
                        handleChange("rol", rolItem);
                        setRolAbierto(false);
                      }}
                      className={`w-full text-left px-5 py-3
                        text-sm transition-colors cursor-pointer ${
                          form.rol === rolItem
                            ? "bg-[#D9A441] text-[#171A18] font-semibold"
                            : "text-white hover:bg-[#4A554E]"
                        }`}
                    >
                      {rolItem}
                    </button>
                  ))}

                </div>
              )}

            </div>
          </section>

          {/* MENSAJE DE ERROR */}
          {feedback && (
            <p className="text-sm text-red-300 bg-red-500/10
              border border-red-500/20 rounded-xl p-3">
              {feedback}
            </p>
          )}

          {/* BOTONES */}
          <div className="flex flex-col-reverse sm:flex-row
            justify-end items-center gap-3 pt-5
            border-t border-white/10">

            <button
              type="button"
              onClick={() => router.back()}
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
              + Agregar usuario
            </button>

          </div>

        </form>
      </div>
    </div>
  </div>
);

}
