import {
  crearMarcaPersonalizada,
  type ConexionDemo,
  type FondoLogoMarca,
  type NuevaMarcaInput,
  type SyncLogDemo,
} from "@/lib/demo/datos";
import type { Plataforma } from "@/lib/conectores/tipos";

const CLAVE_STORAGE = "unifique_portal_estado_v1";

export interface OverrideMarca {
  nombre?: string;
  rubro?: string;
  pais?: string;
  sitioML?: string;
  logoUrl?: string | null;
  logoFondo?: FondoLogoMarca;
}

export interface ReporteProgramado {
  id: string;
  titulo: string;
  plantilla: "ejecutivo" | "publicidad" | "productos" | "agencia";
  frecuencia: "Diario · 08:00" | "Semanal · Lunes 08:30" | "Mensual · Día 1";
  canal: "Email + PDF" | "WhatsApp resumen" | "Email + CSV";
  destinatarios: string;
  incluirLogo: boolean;
  activo: boolean;
}

export interface EstadoPersistidoPortal {
  overrides: Record<string, OverrideMarca>;
  marcasPersonalizadas: NuevaMarcaInput[];
  conexionesOverride: Record<string, Partial<Record<Plataforma, Partial<ConexionDemo>>>>;
  logsExtra: Record<string, SyncLogDemo[]>;
  reportesProgramados: ReporteProgramado[];
}

export const REPORTES_PROGRAMADOS_INICIALES: ReporteProgramado[] = [
  {
    id: "rep-lunes",
    titulo: "Resumen Ejecutivo Semanal",
    plantilla: "ejecutivo",
    frecuencia: "Semanal · Lunes 08:30",
    canal: "Email + PDF",
    destinatarios: "direccion@empresa.com, comercial@empresa.com",
    incluirLogo: true,
    activo: true,
  },
  {
    id: "rep-pauta",
    titulo: "Pulso diario de MER & Ads",
    plantilla: "publicidad",
    frecuencia: "Diario · 08:00",
    canal: "WhatsApp resumen",
    destinatarios: "Equipo Growth (+54 9 11 ...)",
    incluirLogo: true,
    activo: true,
  },
  {
    id: "rep-cierre",
    titulo: "Cierre Mensual de Directorio (USD)",
    plantilla: "agencia",
    frecuencia: "Mensual · Día 1",
    canal: "Email + CSV",
    destinatarios: "socios@empresa.com",
    incluirLogo: true,
    activo: false,
  },
];

const ESTADO_VACIO: EstadoPersistidoPortal = {
  overrides: {},
  marcasPersonalizadas: [],
  conexionesOverride: {},
  logsExtra: {},
  reportesProgramados: REPORTES_PROGRAMADOS_INICIALES,
};

let cacheCliente: EstadoPersistidoPortal | null = null;
const listeners = new Set<() => void>();

function emitir() {
  for (const fn of listeners) fn();
}

function leerDesdeStorage(): EstadoPersistidoPortal {
  if (typeof window === "undefined") return ESTADO_VACIO;
  try {
    const raw = window.localStorage.getItem(CLAVE_STORAGE);
    if (!raw) return ESTADO_VACIO;
    const parsed = JSON.parse(raw) as Partial<EstadoPersistidoPortal>;
    return {
      overrides: parsed.overrides ?? {},
      marcasPersonalizadas: Array.isArray(parsed.marcasPersonalizadas)
        ? parsed.marcasPersonalizadas
        : [],
      conexionesOverride: parsed.conexionesOverride ?? {},
      logsExtra: parsed.logsExtra ?? {},
      reportesProgramados:
        Array.isArray(parsed.reportesProgramados) && parsed.reportesProgramados.length > 0
          ? parsed.reportesProgramados
          : REPORTES_PROGRAMADOS_INICIALES,
    };
  } catch {
    return ESTADO_VACIO;
  }
}

function escribirEnStorage(nuevo: EstadoPersistidoPortal) {
  cacheCliente = nuevo;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(CLAVE_STORAGE, JSON.stringify(nuevo));
    } catch {
      // Cuota excedida u origen restringido: mantenemos el estado en memoria de sesión.
    }
  }
  emitir();
}

export function suscribirEstadoPortal(cb: () => void): () => void {
  listeners.add(cb);
  if (typeof window !== "undefined") {
    const onStorage = (e: StorageEvent) => {
      if (e.key === CLAVE_STORAGE) {
        cacheCliente = leerDesdeStorage();
        emitir();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(cb);
      window.removeEventListener("storage", onStorage);
    };
  }
  return () => {
    listeners.delete(cb);
  };
}

export function obtenerSnapshotPortal(): EstadoPersistidoPortal {
  if (typeof window === "undefined") return ESTADO_VACIO;
  if (!cacheCliente) {
    cacheCliente = leerDesdeStorage();
  }
  return cacheCliente;
}

export function obtenerSnapshotServidorPortal(): EstadoPersistidoPortal {
  return ESTADO_VACIO;
}

export function guardarOverrideMarca(marcaId: string, patch: OverrideMarca) {
  const actual = obtenerSnapshotPortal();
  escribirEnStorage({
    ...actual,
    overrides: {
      ...actual.overrides,
      [marcaId]: {
        ...(actual.overrides[marcaId] ?? {}),
        ...patch,
      },
    },
  });
}

export function agregarMarcaPersonalizadaStorage(input: NuevaMarcaInput): string {
  const generada = crearMarcaPersonalizada(input);
  const actual = obtenerSnapshotPortal();
  const registro: NuevaMarcaInput = {
    id: generada.id,
    nombre: generada.nombre,
    rubro: generada.rubro,
    pais: generada.pais,
    sitioML: generada.sitioML,
    logoUrl: generada.logoUrl,
    logoFondo: generada.logoFondo,
  };
  escribirEnStorage({
    ...actual,
    marcasPersonalizadas: [...actual.marcasPersonalizadas, registro],
  });
  return generada.id;
}

export function eliminarMarcaPersonalizadaStorage(marcaId: string) {
  const actual = obtenerSnapshotPortal();
  const restOverrides = { ...actual.overrides };
  delete restOverrides[marcaId];
  escribirEnStorage({
    ...actual,
    overrides: restOverrides,
    marcasPersonalizadas: actual.marcasPersonalizadas.filter((m) => m.id !== marcaId),
  });
}

export function actualizarConexionStorage(
  marcaId: string,
  plataforma: Plataforma,
  patch: Partial<ConexionDemo>,
  logNuevo?: SyncLogDemo,
) {
  const actual = obtenerSnapshotPortal();
  const porMarca = actual.conexionesOverride[marcaId] ?? {};
  const logsPrev = actual.logsExtra[marcaId] ?? [];
  escribirEnStorage({
    ...actual,
    conexionesOverride: {
      ...actual.conexionesOverride,
      [marcaId]: {
        ...porMarca,
        [plataforma]: {
          ...(porMarca[plataforma] ?? {}),
          ...patch,
        },
      },
    },
    logsExtra: logNuevo
      ? {
          ...actual.logsExtra,
          [marcaId]: [logNuevo, ...logsPrev].slice(0, 20),
        }
      : actual.logsExtra,
  });
}

export function guardarReportesProgramadosStorage(lista: ReporteProgramado[]) {
  const actual = obtenerSnapshotPortal();
  escribirEnStorage({
    ...actual,
    reportesProgramados: lista,
  });
}
