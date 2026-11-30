
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ElementoBloque, { ElementoCatalogo } from "./brand_category_list";

type TipoCatalogo = "marca" | "categoria";

const CLAVE_MARCAS = "frija_marcas_demo";
const CLAVE_CATEGORIAS = "frija_categorias_demo";

interface MarcasCategoriasVistaProps {
  marcasIniciales?: ElementoCatalogo[];
  categoriasIniciales?: ElementoCatalogo[];
}

export default function MarcasCategoriasVista({
  marcasIniciales = [],
  categoriasIniciales = [],
}: MarcasCategoriasVistaProps) {
  const [marcas, setMarcas] = useState<ElementoCatalogo[]>(marcasIniciales);
  const [categorias, setCategorias] =
    useState<ElementoCatalogo[]>(categoriasIniciales);

  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);

  const [modalAbierto, setModalAbierto] = useState(false);
  const [tipoModal, setTipoModal] = useState<TipoCatalogo>("marca");
  const [nombre, setNombre] = useState("");
  const [elementoEditar, setElementoEditar] =
    useState<ElementoCatalogo | null>(null);

  const [eliminar, setEliminar] = useState<{
    id: number | string;
    tipo: TipoCatalogo;
  } | null>(null);

  const [error, setError] = useState("");

  // Cargar los catálogos desde localStorage
  useEffect(() => {
    try {
      const marcasGuardadas = JSON.parse(
        localStorage.getItem(CLAVE_MARCAS) || "[]"
      );

      const categoriasGuardadas = JSON.parse(
        localStorage.getItem(CLAVE_CATEGORIAS) || "[]"
      );

      setMarcas(
        Array.isArray(marcasGuardadas) ? marcasGuardadas : []
      );

      setCategorias(
        Array.isArray(categoriasGuardadas) ? categoriasGuardadas : []
      );
    } catch {
      setMarcas([]);
      setCategorias([]);
    } finally {
      setCargando(false);
    }
  }, []);

  // Guardar marcas
  const guardarMarcas = (lista: ElementoCatalogo[]) => {
    try {
      localStorage.setItem(CLAVE_MARCAS, JSON.stringify(lista));
      setMarcas(lista);
      return true;
    } catch {
      setError("No fue posible guardar las marcas en este navegador.");
      return false;
    }
  };

  // Guardar categorías
  const guardarCategorias = (lista: ElementoCatalogo[]) => {
    try {
      localStorage.setItem(CLAVE_CATEGORIAS, JSON.stringify(lista));
      setCategorias(lista);
      return true;
    } catch {
      setError("No fue posible guardar las categorías en este navegador.");
      return false;
    }
  };

  // Abrir modal para agregar
  const abrirAgregar = (tipo: TipoCatalogo) => {
    setTipoModal(tipo);
    setNombre("");
    setElementoEditar(null);
    setError("");
    setModalAbierto(true);
  };

  // Abrir modal para editar
  const abrirEditar = (
    id: number | string,
    tipo: TipoCatalogo
  ) => {
    const lista = tipo === "marca" ? marcas : categorias;

    const encontrado = lista.find(
      (item) => String(item.id) === String(id)
    );

    if (encontrado) {
      setTipoModal(tipo);
      setElementoEditar({ ...encontrado });
      setNombre(encontrado.nombre);
      setError("");
      setModalAbierto(true);
    }
  };

  // Registrar o actualizar un elemento
  const manejarEnvio = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    const nombreLimpio = nombre.trim();

    if (!nombreLimpio) {
      setError("Ingresa el nombre del elemento.");
      return;
    }

    const lista = tipoModal === "marca" ? marcas : categorias;

    const duplicado = lista.some(
      (item) =>
        item.nombre.toLowerCase() === nombreLimpio.toLowerCase() &&
        (!elementoEditar ||
          String(item.id) !== String(elementoEditar.id))
    );

    if (duplicado) {
      setError(
        `Ya existe una ${
          tipoModal === "marca" ? "marca" : "categoría"
        } con ese nombre.`
      );
      return;
    }

    // Modificar elemento existente
    if (elementoEditar) {
      const actualizadas = lista.map((item) =>
        String(item.id) === String(elementoEditar.id)
          ? { ...item, nombre: nombreLimpio }
          : item
      );

      const guardado =
        tipoModal === "marca"
          ? guardarMarcas(actualizadas)
          : guardarCategorias(actualizadas);

      if (guardado) {
        cerrarModal();
      }

      return;
    }

    // Crear elemento nuevo
    const nuevoElemento: ElementoCatalogo = {
      id: Date.now(),
      nombre: nombreLimpio,
      activo: true,
    };

    const actualizadas = [...lista, nuevoElemento];

    const guardado =
      tipoModal === "marca"
        ? guardarMarcas(actualizadas)
        : guardarCategorias(actualizadas);

    if (guardado) {
      cerrarModal();
    }
  };

  // Activar o desactivar elemento
  const cambiarEstado = (
    id: number | string,
    tipo: TipoCatalogo
  ) => {
    const lista = tipo === "marca" ? marcas : categorias;

    const actualizadas = lista.map((item) =>
      String(item.id) === String(id)
        ? { ...item, activo: !item.activo }
        : item
    );

    if (tipo === "marca") {
      guardarMarcas(actualizadas);
    } else {
      guardarCategorias(actualizadas);
    }
  };

  // Confirmar eliminación
  const confirmarEliminacion = () => {
    if (!eliminar) return;

    const lista =
      eliminar.tipo === "marca" ? marcas : categorias;

    const actualizadas = lista.filter(
      (item) => String(item.id) !== String(eliminar.id)
    );

    const guardado =
      eliminar.tipo === "marca"
        ? guardarMarcas(actualizadas)
        : guardarCategorias(actualizadas);

    if (guardado) {
      setEliminar(null);
    }
  };

  // Cerrar modal
  const cerrarModal = () => {
    setModalAbierto(false);
    setElementoEditar(null);
    setNombre("");
    setError("");
  };

  // BUSCADOR: permite encontrar palabras en marcas y categorías
  const terminosBusqueda = busqueda
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .split(/\s+/)
    .filter(Boolean);

  const coincideBusqueda = (nombre: string) => {
    const nombreNormalizado = nombre
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

    if (terminosBusqueda.length === 0) {
      return true;
    }

    return terminosBusqueda.some((termino) =>
      nombreNormalizado.includes(termino)
    );
  };

  const marcasFiltradas = marcas.filter((item) =>
    coincideBusqueda(item.nombre)
  );

  const categoriasFiltradas = categorias.filter((item) =>
    coincideBusqueda(item.nombre)
  );

  return (
    <div className="min-h-screen text-white flex flex-col font-sans">
      <main className="flex-1 p-8 max-w-7xl mx-auto w-full">

        {/* ENCABEZADO */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Marcas y Categorías
            </h1>

            <p className="text-sm italic text-gray-400 mt-1">
              <Link
                href="/MainAdmin"
                className="hover:text-[#d9a441] transition-colors"
              >
                Inicio
              </Link>
              {" > "}
              <Link
                href="/MainAdmin/AdminResources"
                className="hover:text-[#d9a441] transition-colors"
              >
                Administración
              </Link>
              {" > Marcas y Categorías"}
            </p>
          </div>

          {/* BUSCADOR Y BOTONES */}
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar marca o categoría"
              className="w-64 sm:w-80 bg-[#5b645c]/70 text-white placeholder:text-gray-300 placeholder:italic text-sm px-4 py-2 rounded-md border border-gray-700 focus:outline-none focus:border-[#d9a441] transition-colors"
            />

            <button
              type="button"
              onClick={() => abrirAgregar("marca")}
              className="bg-[#39423b] hover:bg-[#d9a441] text-gray-200 hover:text-[#120f0d] border border-gray-700 hover:border-[#d9a441] text-sm font-medium px-4 py-2 rounded-md transition-colors"
            >
              + Agregar Marca
            </button>

            <button
              type="button"
              onClick={() => abrirAgregar("categoria")}
              className="bg-[#39423b] hover:bg-[#d9a441] text-gray-200 hover:text-[#120f0d] border border-gray-700 hover:border-[#d9a441] text-sm font-medium px-4 py-2 rounded-md transition-colors"
            >
              + Agregar Categoría
            </button>
          </div>
        </div>

        {/* COLUMNAS DE MARCAS Y CATEGORÍAS */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">

          {/* MARCAS */}
          <section
            aria-label="Marcas"
            className="bg-[#2a302b] rounded-xl border border-gray-800 overflow-hidden"
          >
            <div className="bg-[#39423b] px-6 py-3 border-b border-gray-700 flex justify-between">
              <h2 className="text-sm font-medium text-gray-200">
                Marcas
              </h2>

              <span className="text-xs text-gray-400">
                {marcas.length} registros
              </span>
            </div>

            {cargando ? (
              <p className="py-8 text-center text-sm text-gray-400">
                Cargando marcas...
              </p>
            ) : marcas.length === 0 ? (
              <p className="py-8 px-6 text-center text-sm text-gray-400">
                No hay marcas registradas.
              </p>
            ) : marcasFiltradas.length === 0 ? (
              <p className="py-8 px-6 text-center text-sm text-gray-400">
                No se encontraron marcas con "{busqueda}".
              </p>
            ) : (
              marcasFiltradas.map((marca) => (
                <div key={marca.id}>
                  <ElementoBloque
                    {...marca}
                    onEditar={(id) => abrirEditar(id, "marca")}
                    onEliminar={(id) =>
                      setEliminar({ id, tipo: "marca" })
                    }
                  />

                  <div className="flex justify-end px-6 py-1 bg-[#2a302b]">
                    <button
                      type="button"
                      onClick={() =>
                        cambiarEstado(marca.id, "marca")
                      }
                      className={`text-xs transition-colors ${
                        marca.activo
                          ? "text-red-400 hover:text-red-300"
                          : "text-green-400 hover:text-green-300"
                      }`}
                    >
                      {marca.activo ? "Desactivar" : "Activar"}
                    </button>
                  </div>
                </div>
              ))
            )}
          </section>

          {/* CATEGORÍAS */}
          <section
            aria-label="Categorías"
            className="bg-[#2a302b] rounded-xl border border-gray-800 overflow-hidden"
          >
            <div className="bg-[#39423b] px-6 py-3 border-b border-gray-700 flex justify-between">
              <h2 className="text-sm font-medium text-gray-200">
                Categorías
              </h2>

              <span className="text-xs text-gray-400">
                {categorias.length} registros
              </span>
            </div>

            {cargando ? (
              <p className="py-8 text-center text-sm text-gray-400">
                Cargando categorías...
              </p>
            ) : categorias.length === 0 ? (
              <p className="py-8 px-6 text-center text-sm text-gray-400">
                No hay categorías registradas.
              </p>
            ) : categoriasFiltradas.length === 0 ? (
              <p className="py-8 px-6 text-center text-sm text-gray-400">
                No se encontraron categorías con "{busqueda}".
              </p>
            ) : (
              categoriasFiltradas.map((categoria) => (
                <div key={categoria.id}>
                  <ElementoBloque
                    {...categoria}
                    onEditar={(id) =>
                      abrirEditar(id, "categoria")
                    }
                    onEliminar={(id) =>
                      setEliminar({ id, tipo: "categoria" })
                    }
                  />

                  <div className="flex justify-end px-6 py-1 bg-[#2a302b]">
                    <button
                      type="button"
                      onClick={() =>
                        cambiarEstado(categoria.id, "categoria")
                      }
                      className={`text-xs transition-colors ${
                        categoria.activo
                          ? "text-red-400 hover:text-red-300"
                          : "text-green-400 hover:text-green-300"
                      }`}
                    >
                      {categoria.activo ? "Desactivar" : "Activar"}
                    </button>
                  </div>
                </div>
              ))
            )}
          </section>
        </div>
      </main>

      {/* MODAL PARA AGREGAR O MODIFICAR */}
      {modalAbierto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-lg rounded-xl border border-gray-700 bg-[#2a302b] p-6 shadow-2xl">

            <h2 className="mb-6 text-xl font-bold">
              {elementoEditar
                ? "Modificar elemento"
                : "Agregar elemento"}
            </h2>

            <form onSubmit={manejarEnvio}>
              <div className="mb-5">
                <label
                  htmlFor="tipoElemento"
                  className="block text-sm font-medium text-gray-200 mb-2"
                >
                  Tipo de elemento
                </label>

                <select
                  id="tipoElemento"
                  value={tipoModal}
                  onChange={(e) =>
                    setTipoModal(e.target.value as TipoCatalogo)
                  }
                  disabled={elementoEditar !== null}
                  className="w-full rounded-lg border border-gray-600 bg-[#4c514d] px-4 py-2.5 text-white outline-none focus:border-[#d9a441] disabled:opacity-60"
                >
                  <option value="marca">Marca</option>
                  <option value="categoria">Categoría</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="nombreElemento"
                  className="block text-sm font-medium text-gray-200 mb-2"
                >
                  Nombre
                </label>

                <input
                  id="nombreElemento"
                  type="text"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Ingresa el nombre"
                  className="w-full rounded-lg border border-gray-600 bg-[#4c514d] px-4 py-2.5 text-white outline-none focus:border-[#d9a441]"
                  autoFocus
                  required
                />
              </div>

              {error && (
                <p className="mt-3 text-xs font-medium text-red-400">
                  {error}
                </p>
              )}

              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={cerrarModal}
                  className="rounded-lg px-5 py-2.5 text-sm text-gray-300 hover:bg-[#39423b] transition-colors"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="rounded-lg bg-[#d9a441] px-5 py-2.5 text-sm font-semibold text-[#1f2420] hover:bg-[#e3b14f] transition-colors"
                >
                  {elementoEditar
                    ? "Guardar cambios"
                    : "Agregar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL PARA ELIMINAR */}
      {eliminar !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-xl border border-gray-700 bg-[#2a302b] p-6 shadow-2xl">
            <h2 className="mb-3 text-xl font-bold">
              Eliminar elemento
            </h2>

            <p className="text-sm text-gray-300">
              ¿Estás seguro de que deseas eliminar este registro?
              Esta acción no se puede deshacer.
            </p>

            <div className="flex justify-end gap-3 mt-6">
              <button
                type="button"
                onClick={() => setEliminar(null)}
                className="rounded-lg px-5 py-2.5 text-sm text-gray-300 hover:bg-[#39423b] transition-colors"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={confirmarEliminacion}
                className="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 transition-colors"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
