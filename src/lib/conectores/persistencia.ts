import "server-only";
import { cifrar } from "@/lib/cripto";
import { crearClienteAdmin, crearClienteServidor } from "@/lib/supabase/servidor";
import type { CuentaExterna, Plataforma, Tokens } from "./tipos";

export interface ResultadoPersistenciaOAuth {
  guardado: boolean;
  motivo?: string;
  conexionesGuardadas: number;
}

/**
 * Persiste las cuentas devueltas por OAuth en `conexiones` y los tokens cifrados
 * (AES-256-GCM) en `credenciales_conexion` usando la service_role de Supabase.
 * Si el usuario autenticado todavía no tiene organización/marca, crea una inicial.
 */
export async function guardarConexionesOAuth(params: {
  plataforma: Plataforma;
  tokens: Tokens;
  cuentas: CuentaExterna[];
}): Promise<ResultadoPersistenciaOAuth> {
  const admin = crearClienteAdmin();
  const clienteUsuario = await crearClienteServidor();

  if (!admin || !clienteUsuario) {
    return {
      guardado: false,
      motivo: "Supabase no configurado en este entorno",
      conexionesGuardadas: 0,
    };
  }

  if (!process.env.TOKENS_KEY) {
    return {
      guardado: false,
      motivo: "Falta TOKENS_KEY para cifrar credenciales",
      conexionesGuardadas: 0,
    };
  }

  const {
    data: { user },
  } = await clienteUsuario.auth.getUser();

  if (!user) {
    return {
      guardado: false,
      motivo: "Iniciá sesión en /login antes de guardar una conexión",
      conexionesGuardadas: 0,
    };
  }

  // 1. Buscar o crear organización y marca inicial del usuario.
  const { data: membresia } = await admin
    .from("miembros")
    .select("organizacion_id")
    .eq("usuario_id", user.id)
    .limit(1)
    .maybeSingle();

  let organizacionId = membresia?.organizacion_id as string | undefined;

  if (!organizacionId) {
    const nombreBase = user.email?.split("@")[0] ?? "Mi organización";
    const { data: org, error: errOrg } = await admin
      .from("organizaciones")
      .insert({ nombre: nombreBase, tipo: "vendedor", pais: "AR" })
      .select("id")
      .single();
    if (errOrg || !org) throw new Error(`No se pudo crear organización: ${errOrg?.message}`);
    organizacionId = org.id as string;

    const { error: errMiembro } = await admin.from("miembros").insert({
      organizacion_id: organizacionId,
      usuario_id: user.id,
      rol: "duenio",
    });
    if (errMiembro) throw new Error(`No se pudo asociar miembro: ${errMiembro.message}`);
  }

  const { data: marcaExistente } = await admin
    .from("marcas")
    .select("id")
    .eq("organizacion_id", organizacionId)
    .order("creado_en", { ascending: true })
    .limit(1)
    .maybeSingle();

  let marcaId = marcaExistente?.id as string | undefined;

  if (!marcaId) {
    const { data: marca, error: errMarca } = await admin
      .from("marcas")
      .insert({ organizacion_id: organizacionId, nombre: "Marca principal" })
      .select("id")
      .single();
    if (errMarca || !marca) throw new Error(`No se pudo crear marca: ${errMarca?.message}`);
    marcaId = marca.id as string;
  }

  // 2. Guardar conexiones + credenciales cifradas.
  const accessCifrado = cifrar(params.tokens.accessToken);
  const refreshCifrado = params.tokens.refreshToken ? cifrar(params.tokens.refreshToken) : null;
  let guardadas = 0;

  for (const cuenta of params.cuentas) {
    const { data: conexion, error: errCon } = await admin
      .from("conexiones")
      .upsert(
        {
          marca_id: marcaId,
          plataforma: params.plataforma,
          cuenta_externa_id: cuenta.id,
          cuenta_nombre: cuenta.nombre,
          sitio: cuenta.sitio ?? null,
          moneda: cuenta.moneda ?? null,
          estado: "activa",
          ultimo_error: null,
        },
        { onConflict: "marca_id,plataforma,cuenta_externa_id" },
      )
      .select("id")
      .single();

    if (errCon || !conexion) {
      throw new Error(`Error guardando conexión ${cuenta.id}: ${errCon?.message}`);
    }

    const { error: errCred } = await admin.from("credenciales_conexion").upsert(
      {
        conexion_id: conexion.id,
        access_token: accessCifrado,
        refresh_token: refreshCifrado,
        expira_en: params.tokens.expiraEn?.toISOString() ?? null,
        scopes: params.tokens.scopes ?? null,
        actualizado_en: new Date().toISOString(),
      },
      { onConflict: "conexion_id" },
    );

    if (errCred) {
      throw new Error(`Error guardando credenciales de ${cuenta.id}: ${errCred.message}`);
    }
    guardadas++;
  }

  return { guardado: true, conexionesGuardadas: guardadas };
}
