/* Configuración de Supabase.
 * Estos dos valores se copian desde Supabase: Project Settings → API.
 * La clave "anon / public" (o "publishable") es pública por diseño: la seguridad
 * la dan las reglas (RLS) de supabase-setup.sql, no el secreto de esta clave.
 * NUNCA pegues aquí la clave "service_role" / "secret". */
window.SIMA_CONFIG = {
  SUPABASE_URL: "https://wpeuusnxbyhfifjixayw.supabase.co/rest/v1/",
  SUPABASE_ANON_KEY: "sb_publishable_SMT-gpcNxkoD6ddDT7iQdg_GJKDj4uj"
};
