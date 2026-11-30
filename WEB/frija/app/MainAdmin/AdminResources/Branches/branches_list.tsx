
"use client";

export type Sucursales = {
  id: number | string;
  nombre: string;
  ciudad: string;
  direccion: string;
  telefono: string;
  rol?: string;
  activo: boolean;
};

interface SucursalesBloqueProps extends Sucursales {
  onModificar?: (id: number | string) => void;
  onEliminar?: (id: number | string) => void;
}

export default function SucursalesBloque({
  id,
  nombre,
  ciudad,
  direccion,
  telefono,
  activo,
  onModificar,
  onEliminar,
}: SucursalesBloqueProps) {
  const inicial = nombre.trim().charAt(0).toUpperCase() || "?";

  return (
    <tr
      data-sucursal-id={id}
      className={`border-b border-gray-800/80 transition-colors ${
        activo
          ? "bg-[#323933] hover:bg-[#3a423b]"
          : "bg-[#432c2d] hover:bg-[#4e3435]"
      }`}
    >
      <td className="py-3.5 px-6">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 rounded-full bg-[#202521] border border-gray-700 flex items-center justify-center text-sm font-semibold text-gray-200 shrink-0">
            {inicial}
          </div>

          <div>
            <p className="text-sm font-medium text-gray-100">
              {nombre}
            </p>
          </div>
        </div>
      </td>

      <td className="py-3.5 px-6 text-sm text-gray-300">
        {ciudad}
      </td>

      <td className="py-3.5 px-6 text-sm text-gray-300 max-w-xs">
        <span className="block truncate" title={direccion}>
          {direccion}
        </span>
      </td>

      <td className="py-3.5 px-6 text-sm text-gray-300">
        {telefono}
      </td>

      <td className="py-3.5 px-6">
        <span
          className={`text-xs font-semibold px-3 py-1 rounded-full ${
            activo
              ? "bg-green-500/10 text-green-400"
              : "bg-red-500/10 text-red-400"
          }`}
        >
          {activo ? "Activa" : "Inactiva"}
        </span>
      </td>

      <td className="py-3.5 px-6">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => onModificar?.(id)}
            className="inline-flex items-center gap-2 text-sm text-gray-300 hover:text-[#d9a441] transition-colors cursor-pointer"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              className="w-4 h-4"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="m16.862 4.487 1.687-1.687a1.875 1.875 0 1 1 2.652 2.652l-9.193 9.193a4.5 4.5 0 0 1-1.897 1.13l-3.06.918.918-3.06a4.5 4.5 0 0 1 1.13-1.897l7.763-7.763Z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19.5 7.5 16.5 4.5M12 20.25h9"
              />
            </svg>
            Modificar
          </button>

          <button
            type="button"
            onClick={() => onEliminar?.(id)}
            className="inline-flex items-center gap-2 text-sm text-gray-300 hover:text-red-400 transition-colors cursor-pointer"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              className="w-4 h-4"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 7h12m-10 0 .6 13h6.8L16 7M9 7V4h6v3m-5 4v5m4-5v5"
              />
            </svg>
            Eliminar
          </button>
        </div>
      </td>
    </tr>
  );
}
