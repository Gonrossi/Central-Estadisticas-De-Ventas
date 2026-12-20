import "server-only";
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

/**
 * Cifrado de tokens OAuth en reposo (AES-256-GCM).
 * TOKENS_KEY: 32 bytes en base64 (generar con `openssl rand -base64 32`).
 * Formato: v1.<iv>.<tag>.<datos> (todo en base64url).
 */

function clave(): Buffer {
  const k = process.env.TOKENS_KEY;
  if (!k) throw new Error("Falta TOKENS_KEY");
  const buf = Buffer.from(k, "base64");
  if (buf.length !== 32) throw new Error("TOKENS_KEY debe tener 32 bytes");
  return buf;
}

export function cifrar(texto: string): string {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", clave(), iv);
  const datos = Buffer.concat([c.update(texto, "utf8"), c.final()]);
  return ["v1", iv, c.getAuthTag(), datos].map((p) => (typeof p === "string" ? p : p.toString("base64url"))).join(".");
}

export function descifrar(valor: string): string {
  const [v, iv, tag, datos] = valor.split(".");
  if (v !== "v1") throw new Error("Formato de token desconocido");
  const d = createDecipheriv("aes-256-gcm", clave(), Buffer.from(iv, "base64url"));
  d.setAuthTag(Buffer.from(tag, "base64url"));
  return Buffer.concat([d.update(Buffer.from(datos, "base64url")), d.final()]).toString("utf8");
}
