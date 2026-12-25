"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  MARCAS_DEMO,
  crearMarcaPersonalizada,
  generarLogsSyncIniciales,
  type ConexionDemo,
  type MarcaDemo,
  type NuevaMarcaInput,
  type SyncLogDemo,
} from "@/lib/demo/datos";
import type { Plataforma } from "@/lib/conectores/tipos";
import { cortarPeriodo, resumir, type Moneda, type Periodo, type Resumen } from "@/lib/metricas";
import {
  actualizarConexionStorage,
  agregarMarcaPersonalizadaStorage,
  eliminarMarcaPersonalizadaStorage,
  guardarOverrideMarca,
  guardarReportesProgramadosStorage,
  obtenerSnapshotPortal,
  obtenerSnapshotServidorPortal,
  suscribirEstadoPortal,
  type OverrideMarca,
  type ReporteProgramado,
} from "@/lib/almacen-portal";

export type TabModalMarca = "logo" | "nueva";

interface EstadoPanel {
  marcaId: string;
  setMarcaId: (id: string) => void;
  marca: MarcaDemo;
  marcas: MarcaDemo[];
  periodo: Periodo;
  setPeriodo: (p: Periodo) => void;
  moneda: Moneda;
  setMoneda: (m: Moneda) => void;
  actual: MarcaDemo["dias"];
  anterior: MarcaDemo["dias"];
  resumenActual: Resumen;
  resumenAnterior: Resumen;
  /** Factor proporcional del período seleccionado sobre los 180 días base para tablas demo. */
  factorPeriodo: number;
  /** Tipo de cambio promedio del período para convertir montos de tablas demo a USD. */
  cambioPromedio: number;
  /** Historial de sincronizaciones de la marca activa. */
  logsSync: SyncLogDemo[];
  /** Gestión de logos y marcas (multi-empresa / agencias). */
  actualizarMarca: (id: string, patch: OverrideMarca) => void;
  agregarMarca: (input: NuevaMarcaInput) => string;
  eliminarMarca: (id: string) => void;
  /** Gestión viva de conexiones por plataforma. */
  actualizarConexion: (
    plataforma: Plataforma,
    patch: Partial<ConexionDemo>,
    logNuevo?: SyncLogDemo,
  ) => void;
  /** Reportes programados persistidos. */
  reportesProgramados: ReporteProgramado[];
  guardarReportesProgramados: (lista: ReporteProgramado[]) => void;
  /** Modal global de logo y empresas. */
  modalMarcaAbierto: boolean;
  tabModalMarca: TabModalMarca;
  abrirModalMarca: (tab?: TabModalMarca) => void;
  cerrarModalMarca: () => void;
}

const ContextoPanel = createContext<EstadoPanel | null>(null);

export function ProveedorPanel({ children }: { children: ReactNode }) {
  const [marcaId, setMarcaId] = useState<string>(MARCAS_DEMO[0].id);
  const [periodo, setPeriodo] = useState<Periodo>(30);
  const [moneda, setMoneda] = useState<Moneda>("ARS");
  const [modalMarcaAbierto, setModalMarcaAbierto] = useState(false);
  const [tabModalMarca, setTabModalMarca] = useState<TabModalMarca>("logo");

  const persistido = useSyncExternalStore(
    suscribirEstadoPortal,
    obtenerSnapshotPortal,
    obtenerSnapshotServidorPortal,
  );

  const abrirModalMarca = useCallback((tab: TabModalMarca = "logo") => {
    setTabModalMarca(tab);
    setModalMarcaAbierto(true);
  }, []);

  const cerrarModalMarca = useCallback(() => {
    setModalMarcaAbierto(false);
  }, []);

  const marcas = useMemo<MarcaDemo[]>(() => {
    const basePersonalizadas = persistido.marcasPersonalizadas.map((m) =>
      crearMarcaPersonalizada(m),
    );
    const todas = [...MARCAS_DEMO, ...basePersonalizadas];

    return todas.map((m) => {
      const ov = persistido.overrides[m.id];
      const conOv = persistido.conexionesOverride[m.id];
      const existentes = new Set(m.conexiones.map((c) => c.plataforma));
      const conexiones = m.conexiones.map((c) => {
        const patch = conOv?.[c.plataforma];
        return patch ? { ...c, ...patch } : c;
      });
      if (conOv) {
        for (const [plat, patch] of Object.entries(conOv)) {
          const p = plat as Plataforma;
          if (!existentes.has(p) && patch) {
            conexiones.push({
              plataforma: p,
              estado: patch.estado ?? "no_conectada",
              ...patch,
            });
          }
        }
      }
      return {
        ...m,
        nombre: ov?.nombre ?? m.nombre,
        rubro: ov?.rubro ?? m.rubro,
        pais: ov?.pais ?? m.pais,
        sitioML: ov?.sitioML ?? m.sitioML,
        logoUrl: ov && "logoUrl" in ov ? (ov.logoUrl ?? undefined) : m.logoUrl,
        logoFondo: ov?.logoFondo ?? m.logoFondo ?? "claro",
        conexiones,
      };
    });
  }, [persistido]);

  const marcaActivaId = useMemo(
    () => (marcas.some((m) => m.id === marcaId) ? marcaId : marcas[0].id),
    [marcas, marcaId],
  );

  const actualizarMarca = useCallback((id: string, patch: OverrideMarca) => {
    guardarOverrideMarca(id, patch);
  }, []);

  const agregarMarca = useCallback((input: NuevaMarcaInput) => {
    const nuevoId = agregarMarcaPersonalizadaStorage(input);
    setMarcaId(nuevoId);
    return nuevoId;
  }, []);

  const eliminarMarca = useCallback((id: string) => {
    eliminarMarcaPersonalizadaStorage(id);
    setMarcaId((prev) => (prev === id ? MARCAS_DEMO[0].id : prev));
  }, []);

  const actualizarConexion = useCallback(
    (plataforma: Plataforma, patch: Partial<ConexionDemo>, logNuevo?: SyncLogDemo) => {
      actualizarConexionStorage(marcaActivaId, plataforma, patch, logNuevo);
    },
    [marcaActivaId],
  );

  const guardarReportesProgramados = useCallback((lista: ReporteProgramado[]) => {
    guardarReportesProgramadosStorage(lista);
  }, []);

  const valor = useMemo<EstadoPanel>(() => {
    const marca = marcas.find((m) => m.id === marcaActivaId) ?? marcas[0];
    const { actual, anterior } = cortarPeriodo(marca.dias, periodo);
    const resumenActual = resumir(actual, moneda);
    const resumenAnterior = resumir(anterior, moneda);
    const cambioPromedio =
      actual.reduce((acc, d) => acc + d.cambio, 0) / Math.max(1, actual.length);
    const logsExtra = persistido.logsExtra[marca.id] ?? [];
    const logsSync = [...logsExtra, ...generarLogsSyncIniciales(marca)];

    return {
      marcaId: marca.id,
      setMarcaId,
      marca,
      marcas,
      periodo,
      setPeriodo,
      moneda,
      setMoneda,
      actual,
      anterior,
      resumenActual,
      resumenAnterior,
      factorPeriodo: periodo / 90,
      cambioPromedio,
      logsSync,
      actualizarMarca,
      agregarMarca,
      eliminarMarca,
      actualizarConexion,
      reportesProgramados: persistido.reportesProgramados,
      guardarReportesProgramados,
      modalMarcaAbierto,
      tabModalMarca,
      abrirModalMarca,
      cerrarModalMarca,
    };
  }, [
    marcas,
    marcaActivaId,
    periodo,
    moneda,
    persistido.logsExtra,
    persistido.reportesProgramados,
    actualizarMarca,
    agregarMarca,
    eliminarMarca,
    actualizarConexion,
    guardarReportesProgramados,
    modalMarcaAbierto,
    tabModalMarca,
    abrirModalMarca,
    cerrarModalMarca,
  ]);

  return <ContextoPanel.Provider value={valor}>{children}</ContextoPanel.Provider>;
}

export function usePanel(): EstadoPanel {
  const ctx = useContext(ContextoPanel);
  if (!ctx) throw new Error("usePanel debe usarse dentro de ProveedorPanel");
  return ctx;
}
