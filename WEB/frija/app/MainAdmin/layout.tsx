
import Link from "next/link";
import { Suspense } from "react";
import SessionHeader from "../components/SessionHeader";

export default function InicioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {/* FONDO GLOBAL */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-gradient-to-br from-[#070708] via-[#0c0c0e] to-[#050506]"
      >
        <div className="absolute -top-24 left-1/4 h-[34rem] w-[34rem] rounded-full bg-white/[0.045] blur-[130px]" />
        <div className="absolute top-1/4 -right-24 h-[28rem] w-[28rem] rounded-full bg-[#2a2b2e]/30 blur-[120px]" />
        <div className="absolute -bottom-32 left-1/3 h-[32rem] w-[32rem] rounded-full bg-[#18181b]/50 blur-[140px]" />
      </div>

      {/* SIDEBAR EXPANDIBLE */}
      <aside
        className="
          group fixed left-0 top-0 z-50
          flex h-screen w-20 flex-col
          overflow-hidden
          border-r border-white/10
          bg-[#0a0a0c]/90
          px-3 py-8
          shadow-2xl backdrop-blur-xl
          transition-[width] duration-300 ease-in-out
          hover:w-64
        "
      >
        {/* INFORMACIÓN DE SESIÓN */}
        <div className="mb-10 flex min-h-10 items-center justify-center whitespace-nowrap px-2 group-hover:justify-start">
          <div className="overflow-hidden opacity-0 transition-opacity duration-200 group-hover:opacity-100">
            <Suspense
              fallback={
                <span className="text-xs text-gray-500">
                  Cargando sesión...
                </span>
              }
            >
              <SessionHeader />
            </Suspense>
          </div>
        </div>

        {/* NAVEGACIÓN */}
        <nav className="flex flex-col gap-3">

          {/* INICIO */}
          <Link
            href="/MainAdmin"
            title="Inicio"
            className="
              flex h-12 min-w-[224px] items-center gap-4
              rounded-xl px-4
              text-sm font-medium text-white/70
              transition-colors duration-200
              hover:bg-white/10 hover:text-white
            "
          >
            <span className="flex w-5 shrink-0 justify-center text-xl">
              ⌂
            </span>
            <span className="whitespace-nowrap opacity-0 transition-opacity duration-200 group-hover:opacity-100">
              Inicio
            </span>
          </Link>

          {/* ADMINISTRACIÓN */}
          <Link
            href="/MainAdmin/AdminResources"
            title="Administración"
            className="
              flex h-12 min-w-[224px] items-center gap-4
              rounded-xl px-4
              text-sm font-medium text-white/70
              transition-colors duration-200
              hover:bg-white/10 hover:text-white
            "
          >
            <span className="flex w-5 shrink-0 justify-center text-xl">
              ⚙
            </span>
            <span className="whitespace-nowrap opacity-0 transition-opacity duration-200 group-hover:opacity-100">
              Administración
            </span>
          </Link>

          {/* CERRAR SESIÓN */}
          <Link
            href="/"
            title="Cerrar sesión"
            className="
              flex h-12 min-w-[224px] items-center gap-4
              rounded-xl px-4
              text-sm font-medium text-red-400/80
              transition-colors duration-200
              hover:bg-red-500/10 hover:text-red-400
            "
          >
            <span className="flex w-5 shrink-0 justify-center text-xl">
              ↪
            </span>
            <span className="whitespace-nowrap opacity-0 transition-opacity duration-200 group-hover:opacity-100">
              Cerrar sesión
            </span>
          </Link>

        </nav>

        {/* LOGO INFERIOR */}
        <div className="mt-auto flex min-h-16 items-center justify-center border-t border-white/10 pt-5">

          {/* LOGO: DESCOMENTAR PARA MOSTRAR */}
          {/*
          <img
            src="/Images/logo_gral.png"
            alt="Logo Frija"
            className="
              w-36 min-w-36 object-contain
              opacity-0 transition-opacity duration-200
              group-hover:opacity-80
            "
          />
          */}

        </div>
      </aside>

      {/* CONTENIDO: NO SE MUEVE AL EXPANDIR LA SIDEBAR */}
      <main className="min-h-screen pl-20">
        {children}
      </main>
    </>
  );
}
