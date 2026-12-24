"use client";

import { useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from "react";
import {
  Building2,
  Check,
  ImagePlus,
  Link2,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { AvatarMarca } from "./avatar-marca";
import { usePanel, type TabModalMarca } from "./contexto-panel";
import type { FondoLogoMarca } from "@/lib/demo/datos";
import {
  intentarSubirLogoSupabase,
  sincronizarPerfilMarcaSupabase,
} from "@/lib/supabase/logos";

const SITIOS_LATAM = [
  { sitio: "MLA", pais: "Argentina" },
  { sitio: "MLM", pais: "México" },
  { sitio: "MLB", pais: "Brasil" },
  { sitio: "MLC", pais: "Chile" },
  { sitio: "MCO", pais: "Colombia" },
  { sitio: "MLU", pais: "Uruguay" },
  { sitio: "MPE", pais: "Perú" },
];

/**
 * Optimiza imágenes subidas a máx. 256×256 manteniendo proporción y transparencia
 * para que se guarden livianas y nítidas en localStorage / reportes.
 */
async function procesarImagenLogo(archivo: File): Promise<string> {
  if (archivo.size > 4 * 1024 * 1024) {
    throw new Error("El archivo supera 4 MB. Elegí una imagen más liviana (PNG, SVG, JPG o WebP).");
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error("No se pudo leer el archivo seleccionado."));
    reader.readAsDataURL(archivo);
  });

  // Los SVG livianos se preservan vectoriales para nitidez infinita en PDF.
  if (archivo.type === "image/svg+xml" && dataUrl.length < 120_000) {
    return dataUrl;
  }

  return await new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 256;
      const escala = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
      const w = Math.max(1, Math.round(img.width * escala));
      const h = Math.max(1, Math.round(img.height * escala));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      resolve(canvas.toDataURL("image/png"));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

export function ModalMarca() {
  const {
    marca,
    marcas,
    setMarcaId,
    actualizarMarca,
    agregarMarca,
    eliminarMarca,
    modalMarcaAbierto,
    tabModalMarca,
    cerrarModalMarca,
  } = usePanel();

  if (!modalMarcaAbierto) return null;

  return (
    <ModalMarcaContenido
      key={`${marca.id}-${tabModalMarca}`}
      tabInicial={tabModalMarca}
      marca={marca}
      marcas={marcas}
      onSeleccionar={setMarcaId}
      onActualizar={actualizarMarca}
      onAgregar={agregarMarca}
      onEliminar={eliminarMarca}
      onCerrar={cerrarModalMarca}
    />
  );
}

interface ContenidoProps {
  tabInicial: TabModalMarca;
  marca: ReturnType<typeof usePanel>["marca"];
  marcas: ReturnType<typeof usePanel>["marcas"];
  onSeleccionar: (id: string) => void;
  onActualizar: ReturnType<typeof usePanel>["actualizarMarca"];
  onAgregar: ReturnType<typeof usePanel>["agregarMarca"];
  onEliminar: ReturnType<typeof usePanel>["eliminarMarca"];
  onCerrar: () => void;
}

function ModalMarcaContenido({
  tabInicial,
  marca,
  marcas,
  onSeleccionar,
  onActualizar,
  onAgregar,
  onEliminar,
  onCerrar,
}: ContenidoProps) {
  const [tab, setTab] = useState<TabModalMarca>(tabInicial);
  const [nombre, setNombre] = useState(marca.nombre);
  const [rubro, setRubro] = useState(marca.rubro);
  const [sitioML, setSitioML] = useState(marca.sitioML);
  const [logoUrl, setLogoUrl] = useState<string>(marca.logoUrl ?? "");
  const [logoFondo, setLogoFondo] = useState<FondoLogoMarca>(marca.logoFondo ?? "claro");
  const [urlManual, setUrlManual] = useState("");
  const [arrastrando, setArrastrando] = useState(false);
  const [subiendo, setSubiendo] = useState(false);
  const [origenLogo, setOrigenLogo] = useState<"supabase" | "local" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [guardadoOk, setGuardadoOk] = useState(false);

  // Estado del formulario "Nueva empresa"
  const [nuevoNombre, setNuevoNombre] = useState("");
  const [nuevoRubro, setNuevoRubro] = useState("");
  const [nuevoSitio, setNuevoSitio] = useState("MLA");
  const [nuevoLogo, setNuevoLogo] = useState<string>("");
  const [nuevoFondo, setNuevoFondo] = useState<FondoLogoMarca>("claro");

  const inputArchivoRef = useRef<HTMLInputElement>(null);
  const inputNuevoRef = useRef<HTMLInputElement>(null);

  async function cargarArchivo(file: File | undefined, destino: "actual" | "nueva") {
    if (!file) return;
    setError(null);
    setSubiendo(true);
    try {
      // Intenta primero Supabase Storage (si hay sesión autenticada); si no, optimiza local.
      const subidoRemoto = await intentarSubirLogoSupabase(
        file,
        destino === "actual" ? marca.id : "nueva-empresa",
      );
      const url = subidoRemoto ? subidoRemoto.url : await procesarImagenLogo(file);
      setOrigenLogo(subidoRemoto ? "supabase" : "local");

      if (destino === "actual") {
        setLogoUrl(url);
        setGuardadoOk(false);
      } else {
        setNuevoLogo(url);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo procesar la imagen.");
    } finally {
      setSubiendo(false);
    }
  }

  function onFileChange(e: ChangeEvent<HTMLInputElement>, destino: "actual" | "nueva") {
    void cargarArchivo(e.target.files?.[0], destino);
    e.target.value = "";
  }

  function onDrop(e: DragEvent<HTMLDivElement>, destino: "actual" | "nueva") {
    e.preventDefault();
    setArrastrando(false);
    void cargarArchivo(e.dataTransfer.files?.[0], destino);
  }

  function aplicarUrlExterna() {
    const limpia = urlManual.trim();
    if (!limpia) return;
    if (!/^https?:\/\/|^data:image\//i.test(limpia)) {
      setError("Ingresá una URL válida que empiece con https://");
      return;
    }
    setError(null);
    setLogoUrl(limpia);
    setUrlManual("");
    setGuardadoOk(false);
  }

  function guardarPerfilActual(e: FormEvent) {
    e.preventDefault();
    const paisEncontrado =
      SITIOS_LATAM.find((s) => s.sitio === sitioML)?.pais ?? marca.pais;
    const nombreFinal = nombre.trim() || marca.nombre;
    const rubroFinal = rubro.trim() || marca.rubro;
    onActualizar(marca.id, {
      nombre: nombreFinal,
      rubro: rubroFinal,
      sitioML,
      pais: paisEncontrado,
      logoUrl: logoUrl || null,
      logoFondo,
    });
    void sincronizarPerfilMarcaSupabase(marca.id, {
      nombre: nombreFinal,
      rubro: rubroFinal,
      sitioML,
      logoUrl: logoUrl || null,
      logoFondo,
    });
    setGuardadoOk(true);
    window.setTimeout(() => {
      onCerrar();
    }, 450);
  }

  function crearNuevaEmpresa(e: FormEvent) {
    e.preventDefault();
    if (!nuevoNombre.trim()) {
      setError("Ingresá el nombre de la empresa.");
      return;
    }
    const paisEncontrado =
      SITIOS_LATAM.find((s) => s.sitio === nuevoSitio)?.pais ?? "Argentina";
    onAgregar({
      nombre: nuevoNombre.trim(),
      rubro: nuevoRubro.trim() || "E-commerce",
      pais: paisEncontrado,
      sitioML: nuevoSitio,
      logoUrl: nuevoLogo || undefined,
      logoFondo: nuevoFondo,
    });
    onCerrar();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Gestión de empresas y logos"
    >
      <div
        className="fixed inset-0 bg-[#0b0914]/75 backdrop-blur-xs"
        onClick={onCerrar}
      />

      <div className="relative z-10 flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#2a2245] bg-white shadow-2xl">
        {/* Cabecera oscura */}
        <div className="flex items-center justify-between border-b border-[#241e3b] bg-[#0b0914] px-5 py-4 text-white">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#5b21b6]/40 text-[#00e5a0] ring-1 ring-[#6d28d9]/60">
              <Building2 className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-black tracking-tight">
                Empresas y marca blanca en Unifique
              </h2>
              <p className="text-[11px] text-[#b7b0ce]">
                Subí el logo de cada empresa para el portal y los reportes PDF ejecutivos
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar modal"
            className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Pestañas */}
        <div className="flex items-center justify-between gap-2 border-b border-[#e8e5f2] bg-[#f9f8fc] px-5 py-2.5">
          <div className="inline-flex rounded-xl border border-[#e6e3ec] bg-white p-0.5">
            <button
              type="button"
              onClick={() => {
                setTab("logo");
                setError(null);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                tab === "logo"
                  ? "bg-[#5b21b6] text-white shadow-xs"
                  : "text-[#524c63] hover:text-[#0b0914]"
              }`}
            >
              <ImagePlus className="h-3.5 w-3.5" />
              Logo y perfil ({marca.nombre})
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("nueva");
                setError(null);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                tab === "nueva"
                  ? "bg-[#5b21b6] text-white shadow-xs"
                  : "text-[#524c63] hover:text-[#0b0914]"
              }`}
            >
              <Plus className="h-3.5 w-3.5" />
              Sumar nueva empresa
            </button>
          </div>
          <span className="hidden text-[11px] font-semibold text-[#70688a] sm:inline">
            {marcas.length} {marcas.length === 1 ? "empresa" : "empresas"} en el portal
          </span>
        </div>

        {/* Cuerpo */}
        <div className="overflow-y-auto p-5">
          {error ? (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800">
              {error}
            </div>
          ) : null}

          {tab === "logo" ? (
            <form onSubmit={guardarPerfilActual} className="space-y-5">
              {/* Zona de carga + Vista previa en vivo */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                <div className="md:col-span-7">
                  <label className="block text-xs font-bold text-[#0b0914]">
                    Logo de la empresa (PNG, SVG, JPG o WebP)
                  </label>
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setArrastrando(true);
                    }}
                    onDragLeave={() => setArrastrando(false)}
                    onDrop={(e) => onDrop(e, "actual")}
                    className={`mt-2 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-5 text-center transition ${
                      arrastrando
                        ? "border-[#5b21b6] bg-[#f4f1fc]"
                        : "border-[#d8d3e6] bg-[#f9f8fc] hover:border-[#5b21b6]/60"
                    }`}
                  >
                    <Upload className="h-6 w-6 text-[#5b21b6]" />
                    <p className="mt-2 text-xs font-bold text-[#0b0914]">
                      Arrastrá tu logo acá o elegí un archivo
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#70688a]">
                      {subiendo
                        ? "Subiendo y optimizando logo..."
                        : origenLogo === "supabase"
                          ? "Guardado en Supabase Storage (bucket logos-empresas)"
                          : "Se guarda en Supabase Storage al iniciar sesión (o local en modo demo)"}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => inputArchivoRef.current?.click()}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#5b21b6] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#4c1d95]"
                      >
                        <ImagePlus className="h-3.5 w-3.5" />
                        Subir imagen
                      </button>
                      {logoUrl ? (
                        <button
                          type="button"
                          onClick={() => setLogoUrl("")}
                          className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Quitar logo
                        </button>
                      ) : null}
                    </div>
                    <input
                      ref={inputArchivoRef}
                      type="file"
                      accept="image/png,image/jpeg,image/svg+xml,image/webp"
                      onChange={(e) => onFileChange(e, "actual")}
                      className="hidden"
                    />
                  </div>

                  {/* Pegar URL alternativa */}
                  <div className="mt-2.5 flex gap-2">
                    <div className="relative flex-1">
                      <Link2 className="pointer-events-none absolute top-2.5 left-2.5 h-3.5 w-3.5 text-slate-400" />
                      <input
                        type="url"
                        value={urlManual}
                        onChange={(e) => setUrlManual(e.target.value)}
                        placeholder="O pegá una URL de logo (https://...)"
                        className="w-full rounded-xl border border-[#e6e3ec] bg-white py-2 pr-3 pl-8 text-xs text-[#0b0914] focus:border-[#5b21b6] focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={aplicarUrlExterna}
                      className="rounded-xl border border-[#e6e3ec] bg-white px-3 py-2 text-xs font-bold text-[#0b0914] transition hover:bg-[#f4f1fc]"
                    >
                      Usar URL
                    </button>
                  </div>
                </div>

                {/* Vista previa en vivo */}
                <div className="space-y-2.5 md:col-span-5">
                  <p className="text-xs font-bold text-[#0b0914]">Vista previa en vivo</p>

                  {/* Contexto Sidebar oscuro */}
                  <div className="rounded-xl border border-[#2a2245] bg-[#0b0914] p-3 text-white">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#70688a]">
                      En barra lateral
                    </p>
                    <div className="mt-2 flex items-center gap-2.5">
                      <AvatarMarca
                        id={marca.id}
                        nombre={nombre || marca.nombre}
                        logoUrl={logoUrl || undefined}
                        logoFondo={logoFondo}
                        tamano="md"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-white">
                          {nombre || marca.nombre}
                        </p>
                        <p className="truncate text-[10px] text-[#b7b0ce]">
                          {rubro || marca.rubro} · {sitioML}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Contexto Membrete PDF */}
                  <div className="rounded-xl border border-[#e8e5f2] bg-white p-3">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#70688a]">
                      En reporte PDF cliente
                    </p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <AvatarMarca
                          id={marca.id}
                          nombre={nombre || marca.nombre}
                          logoUrl={logoUrl || undefined}
                          logoFondo={logoFondo}
                          tamano="sm"
                        />
                        <span className="truncate text-xs font-black text-[#0b0914]">
                          {nombre || marca.nombre}
                        </span>
                      </div>
                      <span className="shrink-0 rounded-full bg-[#f4f1fc] px-2 py-0.5 text-[9px] font-extrabold text-[#5b21b6]">
                        Unifique.
                      </span>
                    </div>
                  </div>

                  {/* Selector de fondo del marco del logo */}
                  <div>
                    <p className="text-[11px] font-semibold text-[#70688a]">
                      Fondo del contenedor del logo
                    </p>
                    <div className="mt-1 grid grid-cols-3 gap-1.5">
                      {(
                        [
                          ["claro", "Blanco"],
                          ["oscuro", "Oscuro"],
                          ["transparente", "Sin fondo"],
                        ] as const
                      ).map(([val, label]) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setLogoFondo(val)}
                          className={`rounded-lg border px-2 py-1 text-[11px] font-bold transition ${
                            logoFondo === val
                              ? "border-[#5b21b6] bg-[#f4f1fc] text-[#5b21b6]"
                              : "border-[#e8e5f2] bg-white text-[#70688a] hover:text-[#0b0914]"
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Datos editables de la empresa */}
              <div className="grid grid-cols-1 gap-3 border-t border-[#e8e5f2] pt-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="edit-nombre" className="block text-[11px] font-bold text-[#3f3b4d]">
                    Nombre de empresa
                  </label>
                  <input
                    id="edit-nombre"
                    type="text"
                    required
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#e6e3ec] px-3 py-2 text-xs font-semibold text-[#0b0914] focus:border-[#5b21b6] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="edit-rubro" className="block text-[11px] font-bold text-[#3f3b4d]">
                    Rubro / Categoría
                  </label>
                  <input
                    id="edit-rubro"
                    type="text"
                    value={rubro}
                    onChange={(e) => setRubro(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#e6e3ec] px-3 py-2 text-xs text-[#0b0914] focus:border-[#5b21b6] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="edit-sitio" className="block text-[11px] font-bold text-[#3f3b4d]">
                    País / Sitio ML
                  </label>
                  <select
                    id="edit-sitio"
                    value={sitioML}
                    onChange={(e) => setSitioML(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#e6e3ec] bg-white px-3 py-2 text-xs font-semibold text-[#0b0914] focus:border-[#5b21b6] focus:outline-none"
                  >
                    {SITIOS_LATAM.map((s) => (
                      <option key={s.sitio} value={s.sitio}>
                        {s.sitio} — {s.pais}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Otras empresas cargadas */}
              <div className="rounded-xl border border-[#e8e5f2] bg-[#f9f8fc] p-3">
                <p className="text-[11px] font-bold text-[#524c63]">
                  Cambiar o gestionar otras empresas del portal
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {marcas.map((m) => (
                    <div
                      key={m.id}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs ${
                        m.id === marca.id
                          ? "border-[#5b21b6] bg-[#f4f1fc] font-bold text-[#5b21b6]"
                          : "border-[#e8e5f2] bg-white text-[#3f3b4d]"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onSeleccionar(m.id)}
                        className="inline-flex items-center gap-2"
                      >
                        <AvatarMarca
                          id={m.id}
                          nombre={m.nombre}
                          logoUrl={m.logoUrl}
                          logoFondo={m.logoFondo}
                          tamano="xs"
                        />
                        <span>{m.nombre}</span>
                      </button>
                      {m.esPersonalizada ? (
                        <button
                          type="button"
                          onClick={() => onEliminar(m.id)}
                          aria-label={`Eliminar ${m.nombre}`}
                          className="ml-1 rounded p-0.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-[#e8e5f2] pt-4">
                <button
                  type="button"
                  onClick={onCerrar}
                  className="rounded-xl border border-[#e6e3ec] px-4 py-2 text-xs font-bold text-[#524c63] hover:bg-[#f9f8fc]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#5b21b6] px-4 py-2 text-xs font-extrabold text-white shadow-xs transition hover:bg-[#4c1d95]"
                >
                  {guardadoOk ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#00e5a0]" />
                      ¡Guardado!
                    </>
                  ) : (
                    "Guardar cambios y logo"
                  )}
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={crearNuevaEmpresa} className="space-y-4">
              <div className="rounded-xl border border-[#ddd4f7] bg-[#f4f1fc]/70 p-3.5 text-xs text-[#3f3b4d]">
                <strong className="text-[#5b21b6]">Modo Agencia & Multi-Empresa:</strong> sumá tus
                marcas o clientes con su logo oficial. Podrás alternar entre ellas, compararlas en
                el Consolidado y exportar reportes PDF con marca blanca.
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="nueva-nombre" className="block text-xs font-bold text-[#0b0914]">
                    Nombre de la empresa *
                  </label>
                  <input
                    id="nueva-nombre"
                    type="text"
                    required
                    value={nuevoNombre}
                    onChange={(e) => setNuevoNombre(e.target.value)}
                    placeholder="Ej. Patagonia Tech"
                    className="mt-1 w-full rounded-xl border border-[#e6e3ec] px-3 py-2 text-xs font-semibold text-[#0b0914] focus:border-[#5b21b6] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="nueva-rubro" className="block text-xs font-bold text-[#0b0914]">
                    Rubro / Industria
                  </label>
                  <input
                    id="nueva-rubro"
                    type="text"
                    value={nuevoRubro}
                    onChange={(e) => setNuevoRubro(e.target.value)}
                    placeholder="Ej. Electrónica y accesorios"
                    className="mt-1 w-full rounded-xl border border-[#e6e3ec] px-3 py-2 text-xs text-[#0b0914] focus:border-[#5b21b6] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="nueva-sitio" className="block text-xs font-bold text-[#0b0914]">
                    País / Sitio Mercado Libre
                  </label>
                  <select
                    id="nueva-sitio"
                    value={nuevoSitio}
                    onChange={(e) => setNuevoSitio(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#e6e3ec] bg-white px-3 py-2 text-xs font-semibold text-[#0b0914] focus:border-[#5b21b6] focus:outline-none"
                  >
                    {SITIOS_LATAM.map((s) => (
                      <option key={s.sitio} value={s.sitio}>
                        {s.sitio} — {s.pais}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <p className="text-xs font-bold text-[#0b0914]">Logo de la nueva empresa</p>
                  <div className="mt-1 flex items-center gap-3">
                    <AvatarMarca
                      id={nuevoNombre || "nueva"}
                      nombre={nuevoNombre || "Nueva"}
                      logoUrl={nuevoLogo || undefined}
                      logoFondo={nuevoFondo}
                      tamano="md"
                    />
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => inputNuevoRef.current?.click()}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#ddd4f7] bg-[#f4f1fc] px-3 py-1.5 text-xs font-bold text-[#5b21b6] hover:bg-[#ede9fe]"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        {nuevoLogo ? "Cambiar logo" : "Subir logo"}
                      </button>
                      {nuevoLogo ? (
                        <button
                          type="button"
                          onClick={() =>
                            setNuevoFondo((prev) =>
                              prev === "claro"
                                ? "oscuro"
                                : prev === "oscuro"
                                  ? "transparente"
                                  : "claro",
                            )
                          }
                          className="rounded-xl border border-[#e6e3ec] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#524c63]"
                        >
                          Fondo: {nuevoFondo}
                        </button>
                      ) : null}
                    </div>
                    <input
                      ref={inputNuevoRef}
                      type="file"
                      accept="image/png,image/jpeg,image/svg+xml,image/webp"
                      onChange={(e) => onFileChange(e, "nueva")}
                      className="hidden"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-[#e8e5f2] pt-4">
                <button
                  type="button"
                  onClick={onCerrar}
                  className="rounded-xl border border-[#e6e3ec] px-4 py-2 text-xs font-bold text-[#524c63] hover:bg-[#f9f8fc]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#5b21b6] px-4 py-2 text-xs font-extrabold text-white shadow-xs transition hover:bg-[#4c1d95]"
                >
                  <Plus className="h-3.5 w-3.5 text-[#00e5a0]" />
                  Crear empresa y abrir panel
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
