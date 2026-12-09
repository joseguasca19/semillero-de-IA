# Edición de la página con usuario y contraseña (Supabase)

Con esto, los compañeros del semillero inician sesión en la propia página y editan
los textos sin abrir el código. Los cambios se guardan en Supabase y los ve todo el mundo.

## Configuración (una sola vez, ~10 min)

1. Crea una cuenta en https://supabase.com y un **New project** (plan gratuito).
2. En el proyecto: **SQL Editor → New query**, pega el contenido de `supabase-setup.sql` y pulsa **Run**.
3. **Authentication → Sign In / Providers → Email**: desactiva **"Allow new users to sign up"**.
   (Así nadie puede crearse una cuenta por su cuenta; solo entran quienes tú agregues.)
4. **Project Settings → API**: copia la **Project URL** y la clave **anon / public** (o *publishable*)
   y pégalas en `config.js`. No uses la clave `service_role` / `secret`.
5. Sube los archivos a tu hosting (GitHub Pages, etc.).

## Agregar compañeros

**Authentication → Users → Add user → Create new user**: escribe su correo y una contraseña,
y marca **Auto Confirm User**. Entrégales sus datos. Desde ahí también puedes
cambiarles la contraseña o eliminarlos cuando quieras.

## Cómo se edita

1. En la página, botón **Acceso editores** (arriba a la derecha) → correo y contraseña.
2. Los textos con borde punteado se editan haciendo clic y escribiendo.
   En Integrantes y Proyectos cada bloque tiene ▲ ▼ (mover), **Imagen** (cambiar imagen por URL https) y ✕ (eliminar),
   y al final de la lista hay **+ Agregar bloque**.
3. **Guardar cambios** en la barra inferior. **Descartar** recarga sin guardar.

## Qué se puede editar

- Inicio: subtítulo, las 5 tarjetas, el texto de cada apartado y la lista de contacto.
- Cada página interna: el texto de introducción o el cuerpo (Quiénes somos, Misión, Visión, Objetivos, Plan de trabajo, Productos).
- Integrantes (profesores y estudiantes) y Proyectos: bloques que se agregan, borran y reordenan.

No se editan desde la página: los títulos de cada apartado, el menú y las ventanas emergentes de las tarjetas del inicio (esas siguen en `index.html`).

## Notas de seguridad

- Cualquier persona con sesión puede editar todo; no hay roles distintos.
- Si un compañero se va del semillero, elimínalo en Authentication → Users.
- Mientras `config.js` tenga los valores de ejemplo, la página funciona igual que antes y el botón de acceso no aparece.
