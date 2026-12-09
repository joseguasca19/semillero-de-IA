/* SIMA · Edición de contenido con inicio de sesión (Supabase)
 *
 * - Cualquier visitante ve el contenido guardado en la base de datos.
 * - Los editores (usuarios creados en Supabase) inician sesión y editan el texto
 *   directamente sobre la página. Los cambios se guardan en la tabla "contenido".
 * - Las regiones editables se marcan en el HTML con:
 *     data-edit="clave"       → un bloque de texto
 *     data-edit-list="clave"  → una lista de tarjetas (se pueden agregar, borrar y mover)
 */
(function () {
  "use strict";

  var cfg = window.SIMA_CONFIG || {};
  var configurado =
    cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY &&
    !/TU-PROYECTO|PEGA-AQUI/.test(cfg.SUPABASE_URL + cfg.SUPABASE_ANON_KEY);

  if (!configurado || !window.supabase) return; // sin configurar: la página funciona como siempre

  var pagina = document.body.getAttribute("data-pagina") || "index";
  // Se queda solo con https://xxxx.supabase.co (quita /rest/v1, barras finales, espacios…)
  var urlBase = cfg.SUPABASE_URL.trim();
  try { urlBase = new URL(urlBase).origin; } catch (e) {}
  var sb = window.supabase.createClient(urlBase, cfg.SUPABASE_ANON_KEY.trim());
  var editando = false;
  var correo = "";
  var sucios = new Set();
  var plantillas = {};
  var barra = null;
  var rol = "";
  // Páginas que puede editar un usuario con rol "editor" (debe coincidir con supabase-setup.sql)
  var PAGINAS_EDITOR = ["integrantes", "proyectos", "productos"];

  var PERMITIDO = {
    ALLOWED_TAGS: ["section", "div", "h2", "h3", "p", "br", "b", "strong", "i", "em", "u", "a", "ul", "ol", "li", "span"],
    ALLOWED_ATTR: ["href", "target", "rel", "class", "id", "style"]
  };

  function limpiar(html) {
    return window.DOMPurify ? window.DOMPurify.sanitize(html, PERMITIDO) : "";
  }

  function claveDe(el) {
    return el.getAttribute("data-edit") || el.getAttribute("data-edit-list");
  }

  function regiones() {
    return Array.prototype.slice.call(document.querySelectorAll("[data-edit],[data-edit-list]"));
  }

  function buscarRegion(clave) {
    var todas = regiones();
    for (var i = 0; i < todas.length; i++) if (claveDe(todas[i]) === clave) return todas[i];
    return null;
  }

  /* ---------- Contenido guardado ---------- */

  function guardarPlantillas() {
    regiones().forEach(function (r) {
      if (!r.hasAttribute("data-edit-list")) return;
      var primero = r.querySelector(".info-section");
      if (!primero) return;
      var t = primero.cloneNode(true);
      t.removeAttribute("id");
      t.querySelectorAll(".info-copy h2").forEach(function (n) { n.textContent = "Nuevo elemento"; });
      t.querySelectorAll(".info-copy h3, .info-copy p").forEach(function (n) { n.textContent = ""; });
      t.querySelectorAll(".info-image").forEach(function (n) { n.style.backgroundImage = "url('')"; });
      plantillas[claveDe(r)] = t;
    });
  }

  async function cargarContenido() {
    var r = await sb.from("contenido").select("clave,valor").eq("pagina", pagina);
    if (r.error) { console.warn("SIMA: no se pudo cargar el contenido", r.error.message); return; }
    (r.data || []).forEach(function (fila) {
      var el = buscarRegion(fila.clave);
      if (el) el.innerHTML = limpiar(fila.valor);
    });
  }

  /* ---------- Modo edición ---------- */

  function marcar(region) {
    sucios.add(region);
    actualizarBarra();
  }

  function hacerEditable(el) {
    if (!el.querySelector("*") && !el.textContent.trim()) el.innerHTML = ""; // para mostrar el texto guía
    el.setAttribute("contenteditable", "true");
    el.setAttribute("spellcheck", "true");
    el.classList.add("is-editable");
  }

  function boton(texto, titulo, clase, fn) {
    var b = document.createElement("button");
    b.type = "button";
    b.textContent = texto;
    if (titulo) { b.title = titulo; b.setAttribute("aria-label", titulo); }
    if (clase) b.className = clase;
    b.addEventListener("click", fn);
    return b;
  }

  function renumerar(lista) {
    var iconos = lista.querySelectorAll(".info-section .info-icon");
    if (!iconos.length || !/^\d+$/.test(iconos[0].textContent.trim())) return;
    iconos.forEach(function (n, i) { n.textContent = String(i + 1); });
  }

  function ponerControles(bloque, lista) {
    var tools = document.createElement("div");
    tools.className = "edit-ui block-tools";
    tools.setAttribute("contenteditable", "false");

    tools.appendChild(boton("▲", "Subir", "", function () {
      var prev = bloque.previousElementSibling;
      if (prev && prev.classList.contains("info-section")) {
        lista.insertBefore(bloque, prev); renumerar(lista); marcar(lista);
      }
    }));
    tools.appendChild(boton("▼", "Bajar", "", function () {
      var sig = bloque.nextElementSibling;
      if (sig && sig.classList.contains("info-section")) {
        lista.insertBefore(sig, bloque); renumerar(lista); marcar(lista);
      }
    }));
    if (bloque.querySelector(".info-image")) {
      tools.appendChild(boton("Imagen", "Cambiar imagen", "", function () {
        var img = bloque.querySelector(".info-image");
        var actual = (img.style.backgroundImage || "").replace(/^url\(["']?/, "").replace(/["']?\)$/, "");
        var url = window.prompt("Pega la dirección (https://…) de la imagen.\nDéjala vacía para quitarla:", actual);
        if (url === null) return;
        url = url.trim();
        if (url && !/^https:\/\//i.test(url)) { window.alert("La dirección debe empezar por https://"); return; }
        img.style.backgroundImage = url ? 'url("' + url.replace(/"/g, "%22") + '")' : "url('')";
        marcar(lista);
      }));
    }
    tools.appendChild(boton("✕", "Eliminar este bloque", "danger", function () {
      if (!window.confirm("¿Eliminar este bloque? Se borrará al guardar los cambios.")) return;
      bloque.remove(); renumerar(lista); marcar(lista);
    }));
    bloque.appendChild(tools);
  }

  function prepararBloque(bloque, lista) {
    bloque.querySelectorAll(".info-copy h2, .info-copy h3, .info-copy p").forEach(hacerEditable);
    ponerControles(bloque, lista);
  }

  function prepararLista(lista) {
    var clave = claveDe(lista);
    lista.querySelectorAll(".list-title").forEach(hacerEditable);
    lista.querySelectorAll(".info-section").forEach(function (b) { prepararBloque(b, lista); });

    var fila = document.createElement("div");
    fila.className = "edit-ui add-row";
    fila.setAttribute("contenteditable", "false");
    fila.appendChild(boton("+ Agregar bloque", "", "", function () {
      var molde = plantillas[clave];
      if (!molde) { window.alert("No hay un modelo de bloque para esta lista."); return; }
      var nuevo = molde.cloneNode(true);
      lista.insertBefore(nuevo, fila);
      prepararBloque(nuevo, lista);
      renumerar(lista);
      marcar(lista);
      var h = nuevo.querySelector(".info-copy h2");
      if (h) h.focus();
    }));
    lista.appendChild(fila);
  }

  function activarEdicion(email) {
    if (editando) return;
    editando = true;
    correo = email || "";
    document.body.classList.add("edit-mode");
    try { document.execCommand("defaultParagraphSeparator", false, "br"); } catch (e) {}

    regiones().forEach(function (r) {
      if (r.hasAttribute("data-edit-list")) prepararLista(r);
      else hacerEditable(r);
    });

    var acceso = document.querySelector(".nav-login");
    if (acceso) acceso.hidden = true;
    crearBarra();
  }

  /* ---------- Permisos según rol ---------- */

  // Consulta el rol del usuario (tabla "roles") y decide si se activa la edición en esta página.
  async function entrar(email) {
    correo = email || "";
    var acceso = document.querySelector(".nav-login");
    if (acceso) acceso.hidden = true;

    var r = await sb.from("roles").select("rol").eq("email", correo.toLowerCase()).maybeSingle();
    if (r.error) { avisar("No se pudo comprobar tu rol: " + r.error.message); return; }
    rol = r.data ? r.data.rol : "";

    if (!rol) {
      avisar("Tu cuenta aún no tiene permisos de edición. Pide a un administrador que te asigne un rol.");
    } else if (rol === "editor" && PAGINAS_EDITOR.indexOf(pagina) < 0) {
      avisar("Con tu cuenta solo puedes editar Integrantes, Proyectos y Productos.", true);
    } else {
      activarEdicion(correo);
    }
  }

  // Barra informativa (sin edición): mensaje, accesos a las páginas permitidas y cerrar sesión
  function avisar(texto, conEnlaces) {
    var b = document.createElement("div");
    b.className = "edit-bar edit-ui";
    b.setAttribute("role", "region");
    var info = document.createElement("span");
    info.className = "edit-bar-info";
    info.textContent = correo;
    var msg = document.createElement("span");
    msg.className = "edit-bar-status";
    msg.setAttribute("data-tipo", "pendiente");
    msg.textContent = texto;
    b.appendChild(info);
    b.appendChild(msg);
    if (conEnlaces) {
      [["Integrantes", "Integrantes.html"], ["Proyectos", "Proyectos.html"], ["Productos", "Productos.html"]].forEach(function (x) {
        b.appendChild(boton(x[0], "", "", function () { window.location.href = x[1]; }));
      });
    }
    b.appendChild(boton("Cerrar sesión", "", "", async function () {
      await sb.auth.signOut();
      window.location.reload();
    }));
    document.body.appendChild(b);
  }

  /* ---------- Barra inferior ---------- */

  function crearBarra() {
    barra = document.createElement("div");
    barra.className = "edit-bar edit-ui";
    barra.setAttribute("role", "region");
    barra.setAttribute("aria-label", "Barra de edición");

    var info = document.createElement("span");
    info.className = "edit-bar-info";
    info.textContent = "✎ Modo edición · " + correo + (rol === "admin" ? " (administrador)" : "");

    var estado = document.createElement("span");
    estado.className = "edit-bar-status";
    estado.id = "editStatus";
    estado.setAttribute("aria-live", "polite");

    var guardar = boton("Guardar cambios", "", "primary", guardarCambios);
    guardar.id = "editSave";
    guardar.disabled = true;

    var descartar = boton("Descartar", "", "", function () {
      if (sucios.size && !window.confirm("¿Descartar los cambios sin guardar?")) return;
      sucios.clear();
      window.location.reload();
    });

    var salir = boton("Cerrar sesión", "", "", async function () {
      if (sucios.size && !window.confirm("Tienes cambios sin guardar. ¿Cerrar sesión de todos modos?")) return;
      sucios.clear();
      await sb.auth.signOut();
      window.location.reload();
    });

    barra.appendChild(info);
    barra.appendChild(estado);
    barra.appendChild(guardar);
    barra.appendChild(descartar);
    barra.appendChild(salir);
    document.body.appendChild(barra);
  }

  function mensaje(texto, tipo) {
    var e = document.getElementById("editStatus");
    if (!e) return;
    e.textContent = texto || "";
    e.setAttribute("data-tipo", tipo || "");
  }

  function actualizarBarra() {
    var g = document.getElementById("editSave");
    if (g) g.disabled = sucios.size === 0;
    if (sucios.size) mensaje("Cambios sin guardar", "pendiente");
  }

  /* ---------- Guardar ---------- */

  function serializar(region) {
    var c = region.cloneNode(true);
    c.querySelectorAll(".edit-ui").forEach(function (n) { n.remove(); });
    c.querySelectorAll("[contenteditable]").forEach(function (n) {
      n.removeAttribute("contenteditable");
      n.removeAttribute("spellcheck");
    });
    c.querySelectorAll(".is-editable").forEach(function (n) {
      n.classList.remove("is-editable");
      if (!n.getAttribute("class")) n.removeAttribute("class");
    });
    return limpiar(c.innerHTML);
  }

  async function guardarCambios() {
    if (!sucios.size) return;
    var btn = document.getElementById("editSave");
    btn.disabled = true;
    mensaje("Guardando…", "");

    var ahora = new Date().toISOString();
    var enviados = Array.from(sucios);
    var filas = enviados.map(function (r) {
      return { pagina: pagina, clave: claveDe(r), valor: serializar(r), actualizado_por: correo, actualizado_en: ahora };
    });

    var r = await sb.from("contenido").upsert(filas, { onConflict: "pagina,clave" });
    if (r.error) {
      btn.disabled = false;
      mensaje("No se pudo guardar: " + r.error.message, "error");
      return;
    }
    enviados.forEach(function (x) { sucios.delete(x); });
    mensaje("✔ Guardado", "ok");
    actualizarBarra();
    if (!sucios.size) setTimeout(function () { if (!sucios.size) mensaje("", ""); }, 3000);
  }

  window.addEventListener("beforeunload", function (e) {
    if (sucios.size) { e.preventDefault(); e.returnValue = ""; }
  });

  /* ---------- Comportamiento al editar ---------- */

  document.addEventListener("input", function (e) {
    if (!editando || !e.target.closest) return;
    var r = e.target.closest("[data-edit],[data-edit-list]");
    if (r) marcar(r);
  });

  // Pegar siempre como texto plano (evita traer estilos de Word, web, etc.)
  document.addEventListener("paste", function (e) {
    if (!editando || !e.target.closest || !e.target.closest("[contenteditable='true']")) return;
    e.preventDefault();
    var texto = (e.clipboardData || window.clipboardData).getData("text/plain");
    document.execCommand("insertText", false, texto);
  });

  // Las tarjetas del inicio abren una ventana al hacer clic o al pulsar Enter/Espacio:
  // en modo edición eso se desactiva para poder escribir en ellas.
  document.addEventListener("click", function (e) {
    if (!editando || !e.target.closest) return;
    if (e.target.closest("[data-card]")) e.stopPropagation();
    // Los títulos del inicio son enlaces a su página: en edición no deben navegar
    if (e.target.closest("a.section-link")) e.preventDefault();
  }, true);
  document.addEventListener("keydown", function (e) {
    if (editando && e.target.isContentEditable) e.stopPropagation();
  }, true);

  /* ---------- Inicio de sesión ---------- */

  function crearBotonAcceso() {
    var nav = document.querySelector(".nav");
    if (!nav) return;
    var b = document.createElement("button");
    b.type = "button";
    b.className = "nav-login";
    b.textContent = "Acceso editores";
    b.addEventListener("click", abrirLogin);
    nav.appendChild(b);
  }

  function abrirLogin() {
    var overlay = document.createElement("div");
    overlay.className = "login-overlay";
    overlay.innerHTML =
      '<form class="login-box" role="dialog" aria-modal="true" aria-labelledby="loginTitulo">' +
      '<button type="button" class="login-close" aria-label="Cerrar">✕</button>' +
      '<p class="eyebrow">SIMA</p>' +
      '<h2 id="loginTitulo">Acceso editores</h2>' +
      '<div class="gold-line"></div>' +
      '<label>Correo<input type="email" name="email" autocomplete="username" required></label>' +
      '<label>Contraseña<input type="password" name="password" autocomplete="current-password" required></label>' +
      '<p class="login-error" role="alert" hidden></p>' +
      '<button type="submit" class="login-submit">Iniciar sesión</button>' +
      '</form>';
    document.body.appendChild(overlay);

    var form = overlay.querySelector("form");
    var error = overlay.querySelector(".login-error");
    var enviar = overlay.querySelector(".login-submit");
    var cerrar = function () { overlay.remove(); };

    overlay.querySelector(".login-close").addEventListener("click", cerrar);
    overlay.addEventListener("click", function (e) { if (e.target === overlay) cerrar(); });
    overlay.addEventListener("keydown", function (e) { if (e.key === "Escape") cerrar(); });
    form.email.focus();

    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      error.hidden = true;
      enviar.disabled = true;
      enviar.textContent = "Entrando…";
      var r = await sb.auth.signInWithPassword({ email: form.email.value.trim(), password: form.password.value });
      enviar.disabled = false;
      enviar.textContent = "Iniciar sesión";
      if (r.error) {
        error.textContent = /invalid login/i.test(r.error.message)
          ? "Correo o contraseña incorrectos."
          : "No se pudo iniciar sesión: " + r.error.message;
        error.hidden = false;
        return;
      }
      cerrar();
      entrar(r.data.user && r.data.user.email);
    });
  }

  /* ---------- Arranque ---------- */

  async function iniciar() {
    guardarPlantillas();
    crearBotonAcceso();
    await cargarContenido();
    var s = await sb.auth.getSession();
    if (s.data && s.data.session) entrar(s.data.session.user.email);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
})();
