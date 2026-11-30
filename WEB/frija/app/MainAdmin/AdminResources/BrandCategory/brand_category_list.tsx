
"use client";

export type ElementoCatalogo = {
  id: number | string;
  nombre: string;
  activo: boolean;
};

interface ElementoBloqueProps extends ElementoCatalogo {
  onEditar?: (id: number | string) => void;
  onEliminar?: (id: number | string) => void;
}

export default function ElementoBloque({
  id,
  nombre,
  activo,
  onEditar,
  onEliminar,
}: ElementoBloqueProps) {
  const inicial = nombre.trim().charAt(0).toUpperCase() || "?";

  return (
    <div
      data-elemento-id={id}
      className={`px-6 py-3.5 border-b border-gray-800/80 last:border-b-0 flex items-center justify-between transition-colors ${
        activo
          ? "bg-[#323933] hover:bg-[#3a423b]"
          : "bg-[#432c2d] hover:bg-[#4e3435]"
      }`}
    >
      <div className="flex items-center gap-4 min-w-0">
        <div className="w-8 h-8 rounded-full bg-[#202521] border border-gray-700 flex items-center justify-center text-sm font-semibold text-gray-200 shrink-0">
          {inicial}
        </div>

        <span className="text-sm font-medium text-gray-100 truncate">
          {nombre}
        </span>

        {!activo && (
          <span className="text-xs font-semibold text-red-400 ml-2 shrink-0">
            Inactivo
          </span>
        )}
      </div>

      <div className="flex items-center gap-4 shrink-0 ml-4">
        <button
          type="button"
          onClick={() => onEditar?.(id)}
          className="inline-flex items-center gap-2 text-sm text-gray-300 hover:text-[#d9a441] transition-colors"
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
          Editar
        </button>

        <button
          type="button"
          onClick={() => onEliminar?.(id)}
          className="inline-flex items-center gap-2 text-sm text-gray-300 hover:text-red-400 transition-colors"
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
    </div>
  );
}
