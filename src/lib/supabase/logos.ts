"use client";

import { crearClienteNavegador } from "./cliente";
import type { FondoLogoMarca } from "@/lib/demo/datos";

const BUCKET_LOGOS = "logos-empresas";
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface ResultadoSubidaLogo {
  url: string;
  origen: "supabase" | "local";
}

function extensionPorTipo(tipo: string): string {
  if (tipo === "image/svg+xml") return "svg";
  if (tipo === "image/webp") return "webp";
  if (tipo === "image/jpeg") return "jpg";
  return "png";
}

/**
 * Sube el logo al bucket `logos-empresas` de Supabase Storage cuando el usuario
 * tiene sesión autenticada. En modo demo sin sesión devuelve null para usar respaldo local.
 */
export async function intentarSubirLogoSupabase(
  archivo: File,
  marcaId: string,
): Promise<ResultadoSubidaLogo | null> {
  const supabase = crearClienteNavegador();
  if (!supabase) return null;

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;

    const ext = extensionPorTipo(archivo.type);
    const slugMarca = marcaId.replace(/[^a-z0-9_-]/gi, "").slice(0, 40) || "marca";
    const ruta = `${user.id}/${slugMarca}-${Date.now()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from(BUCKET_LOGOS)
      .upload(ruta, archivo, {
        cacheControl: "3600",
        upsert: true,
        contentType: archivo.type || "image/png",
      });

    if (uploadError) return null;

    const { data: pub } = supabase.storage.from(BUCKET_LOGOS).getPublicUrl(ruta);
    if (!pub?.publicUrl) return null;

    return { url: pub.publicUrl, origen: "supabase" };
  } catch {
    return null;
  }
}

/**
 * Si la marca tiene UUID real de PostgreSQL y el usuario está autenticado,
 * persiste también nombre, rubro, sitio ML, logo_url y logo_fondo en `public.marcas`.
 */
export async function sincronizarPerfilMarcaSupabase(
  marcaId: string,
  datos: {
    nombre: string;
    rubro: string;
    sitioML: string;
    logoUrl: string | null;
    logoFondo: FondoLogoMarca;
  },
): Promise<boolean> {
  if (!UUID_REGEX.test(marcaId)) return false;
  const supabase = crearClienteNavegador();
  if (!supabase) return false;

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return false;

    const { error } = await supabase
      .from("marcas")
      .update({
        nombre: datos.nombre,
        rubro: datos.rubro,
        sitio_ml: datos.sitioML,
        logo_url: datos.logoUrl,
        logo_fondo: datos.logoFondo,
      })
      .eq("id", marcaId);

    return !error;
  } catch {
    return false;
  }
}

/**
 * Registra una solicitud de acceso anticipado desde la Web de inicio en `public.solicitudes_acceso`.
 */
export async function guardarSolicitudAccesoSupabase(datos: {
  empresa: string;
  email: string;
  pais: string;
}): Promise<boolean> {
  const supabase = crearClienteNavegador();
  if (!supabase) return false;

  try {
    const { error } = await supabase.from("solicitudes_acceso").insert({
      empresa: datos.empresa.trim() || "Sin nombre",
      email: datos.email.trim().toLowerCase(),
      pais: datos.pais || "Argentina",
    });
    return !error;
  } catch {
    return false;
  }
}
