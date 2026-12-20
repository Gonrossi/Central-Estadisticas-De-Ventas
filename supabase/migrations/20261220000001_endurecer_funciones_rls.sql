-- Revocar ejecución anónima de las funciones auxiliares de RLS.
revoke execute on function public.es_miembro(uuid) from public, anon;
revoke execute on function public.puede_ver_marca(uuid) from public, anon;
grant execute on function public.es_miembro(uuid) to authenticated;
grant execute on function public.puede_ver_marca(uuid) to authenticated;
