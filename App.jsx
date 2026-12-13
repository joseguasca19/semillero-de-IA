import React, { useState, useEffect } from "https://esm.sh/react@18.2.0";
import { createRoot } from "https://esm.sh/react-dom@18.2.0/client";

const destinations = [
  {
    key: "investigacion",
    title: "Investigación",
    text: "Generamos conocimiento aplicado en inteligencia artificial.",
    detail: "Documentamos y desarrollamos proyectos de investigación aplicada en inteligencia artificial, explorando su relación con las matemáticas y otras disciplinas. Publicamos avances, participamos en eventos académicos y construimos una base de conocimiento colectiva para el semillero.",
    image: "https://images.unsplash.com/photo-1677442135703-1787eea5ce01?auto=format&fit=crop&w=700&q=85"
  },
  {
    key: "formacion",
    title: "Formación",
    text: "Preparamos semilleristas en herramientas y modelos de IA.",
    detail: "Ofrecemos espacios de formación en fundamentos de inteligencia artificial, aprendizaje automático y herramientas de programación, dirigidos a los integrantes del semillero, para que cada semillerista adquiera las competencias necesarias para participar en los proyectos.",
    image: "https://images.unsplash.com/photo-1758270705290-62b6294dd044?auto=format&fit=crop&w=700&q=85"
  },
  {
    key: "aplicaciones",
    title: "Aplicaciones",
    text: "Algoritmos e IA al servicio de problemas reales.",
    detail: "Trabajamos en la aplicación de algoritmos de IA a problemas reales, principalmente en el campo de las matemáticas y las ciencias, diseñando modelos y prototipos que muestran el potencial de estas herramientas en contextos prácticos.",
    image: "https://images.unsplash.com/photo-1697577418970-95d99b5a55cf?auto=format&fit=crop&w=700&q=85"
  },
  {
    key: "proyectos",
    title: "Proyectos",
    text: "Ideas que se convierten en prototipos funcionales.",
    detail: "Reunimos las iniciativas que nacen dentro del semillero: desde ideas exploratorias hasta prototipos funcionales. Cada proyecto pasa por etapas de planeación, desarrollo y evaluación, con el acompañamiento de docentes y estudiantes.",
    image: "https://images.unsplash.com/photo-1709120395858-92f1c7c577f5?auto=format&fit=crop&w=700&q=85"
  },
  {
    key: "divulgacion",
    title: "Divulgación",
    text: "Compartimos nuestros resultados con la comunidad académica.",
    detail: "Compartimos los resultados de nuestro trabajo con la comunidad académica a través de ponencias, publicaciones y actividades de socialización, buscando generar impacto más allá del semillero.",
    image: "https://images.unsplash.com/photo-1694903089438-bf28d4697d9a?auto=format&fit=crop&w=700&q=85"
  }
];

// Cada apartado enlaza a su propia página (igual que index.html)
const sections = [
  {
    id: "quienes-somos",
    icon: "◉",
    title: "¿Quiénes somos?",
    href: "Quiénes somos.html",
    text: "Somos el Semillero de Investigación con Inteligencia Artificial Aplicada (SIIA), conformado por estudiantes y docentes interesados en explorar los fundamentos, herramientas y aplicaciones de la IA en las matemáticas y otras áreas del conocimiento. Promovemos el aprendizaje colaborativo y el pensamiento científico.",
    image: "https://images.unsplash.com/photo-1677442135136-760c813028c0?auto=format&fit=crop&w=1200&q=85"
  },
   {
    id: "integrantes",
    icon: "◉",
    title: "Integrantes",
    href: "Integrantes.html",
    text: "Somos el Semillero de Investigación con Inteligencia Artificial Aplicada (SIIA), conformado por estudiantes y docentes interesados en explorar los fundamentos, herramientas y aplicaciones de la IA en las matemáticas y otras áreas del conocimiento. Promovemos el aprendizaje colaborativo y el pensamiento científico.",
    image: "https://images.unsplash.com/photo-1677442135136-760c813028c0?auto=format&fit=crop&w=1200&q=85"
  },
  {
    id: "objetivos",
    icon: "◎",
    title: "Objetivos",
    href: "Objetivos.html",
    text: "• Fomentar la investigación en inteligencia artificial aplicada.\n• Desarrollar proyectos que integren la IA con las matemáticas y otras disciplinas.\n• Fortalecer las competencias investigativas de los semilleristas.\n• Divulgar los resultados obtenidos a la comunidad académica.",
    image: "https://images.unsplash.com/photo-1744640326166-433469d102f2?auto=format&fit=crop&w=1200&q=85"
  },
  {
    id: "mision",
    icon: "△",
    title: "Misión",
    href: "Misión.html",
    text: "Impulsar la formación investigativa de nuestros integrantes mediante el estudio y la aplicación de la inteligencia artificial, generando soluciones innovadoras que aporten valor a la comunidad académica y a la sociedad.",
    image: "https://images.unsplash.com/photo-1737644467636-6b0053476bb2?auto=format&fit=crop&w=1200&q=85"
  },
  {
    id: "vision",
    icon: "△",
    title: "Visión",
    href: "Visión.html",
    text: "Impulsar la formación investigativa de nuestros integrantes mediante el estudio y la aplicación de la inteligencia artificial, generando soluciones innovadoras que aporten valor a la comunidad académica y a la sociedad.",
    image: "https://images.unsplash.com/photo-1737644467636-6b0053476bb2?auto=format&fit=crop&w=1200&q=85"
  },
  {
    id: "plan-de-trabajo",
    icon: "+",
    title: "Plan de trabajo",
    href: "Plan de trabajo.html",
    text: "Organizamos nuestro trabajo en fases: exploración conceptual de la inteligencia artificial, formación técnica de los integrantes, desarrollo de proyectos aplicados y socialización de resultados, fortaleciendo así el proceso investigativo del semillero.",
    image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1200&q=85"
  },
  {
    id: "proyectos",
    icon: "▢",
    title: "Proyectos",
    href: "Proyectos.html",
    text: "Nuestro proyecto explora cómo la inteligencia artificial puede aplicarse a la resolución de problemas matemáticos y científicos, desarrollando prototipos, modelos y herramientas que evidencian su potencial dentro del proceso investigativo del semillero.",
    image: "https://images.unsplash.com/photo-1646583288948-24548aedffd8?auto=format&fit=crop&w=1200&q=85"
  },
  {
    id: "productos",
    icon: "+",
    title: "Productos",
    href: "Productos.html",
    text: "Organizamos nuestro trabajo en fases: exploración conceptual de la inteligencia artificial, formación técnica de los integrantes, desarrollo de proyectos aplicados y socialización de resultados, fortaleciendo así el proceso investigativo del semillero.",
    image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1200&q=85"
  }
];

function App() {
  const [activeCard, setActiveCard] = useState(null);

  const closeModal = () => setActiveCard(null);

  useEffect(() => {
    document.body.classList.toggle("modal-open", Boolean(activeCard));
    const onKeyDown = (e) => {
      if (e.key === "Escape") closeModal();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [activeCard]);

  return (
    <>
      <header className="hero" id="inicio">
        <nav className="nav container">
          <a className="brand" href="#inicio">◉ <span>SIMA</span></a>
          <div className="nav-links">
            <a href="#quienes-somos">¿Quiénes somos?</a>
            <a href="#integrantes">Integrantes</a>
            <a href="#objetivos">Objetivos</a>
            <a href="#mision">Misión</a>
            <a href="#vision">Visión</a>
            <a href="#plan-de-trabajo">Plan de trabajo</a>
            <a href="#proyectos">Proyectos</a>
            <a href="#productos">Productos</a>
            <a href="#contactos">Contactos</a>
          </div>
        </nav>

        <div className="hero-content container">
          <p className="eyebrow">SEMILLERO DE INVESTIGACIÓN</p>
          <h1>SIMA</h1>
          <p className="hero-copy">Semillero de investigación con inteligencia artificial aplicada</p>
        </div>

        <div className="socials" aria-label="Redes sociales">
          <a href="#contactos">◎</a>
          <a href="#contactos">f</a>
          <a href="#contactos">◌</a>
        </div>

        <div className="destination-grid container">
          {destinations.map((item) => (
            <article
              className="destination-card"
              key={item.key}
              tabIndex={0}
              role="button"
              aria-haspopup="dialog"
              onClick={() => setActiveCard(item)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setActiveCard(item);
                }
              }}
              style={{backgroundImage: `url(${item.image})`}}
            >
              <div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            </article>
          ))}
        </div>
      </header>

      <main className="main">
        <div className="container">
          {sections.map((section) => (
            <section className="info-section" id={section.id} key={section.id}>
              <div className="info-icon">{section.icon}</div>
              <div className="info-copy">
                <a className="section-link" href={section.href}><h2>{section.title}</h2></a>
                <p>{section.text}</p>
              </div>
              <div className="info-image" style={{backgroundImage: `url(${section.image})`}} />
            </section>
          ))}
        </div>
      </main>

      <section className="contact-section" id="contactos">
        <div className="container contact-layout">
          <div className="contact-info">
            <p className="eyebrow">ESTAMOS PARA AYUDARTE</p>
            <h2>CONTACTOS</h2>
            <div className="gold-line"></div>
            <ul>
              <li><span>✉</span> sima@investigacion.edu.co</li>
              <li><span>☎</span> +57 300 123 4567</li>
              <li><span>⌖</span> Popayán, Cauca, Colombia</li>
              <li><span>◷</span> Lun – Vie: 9:00 a.m. – 6:00 p.m.</li>
            </ul>
            <p className="follow">Síguenos en nuestras redes</p>
            <div className="social-row">
              <a href="#inicio">◎</a><a href="#inicio">f</a><a href="#inicio">▶</a><a href="#inicio">♪</a>
            </div>
          </div>

          <form className="contact-form" onSubmit={async (e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const datos = new FormData(form);
            const cfg = window.SIMA_CONFIG || {};
            if (!window.supabase || !cfg.SUPABASE_URL || !cfg.SUPABASE_ANON_KEY) {
              alert("El formulario no está disponible en este momento.");
              return;
            }
            const button = form.querySelector("button[type='submit']");
            button.disabled = true;
            button.textContent = "Enviando...";
            try {
              const sb = window.supabase.createClient(new URL(cfg.SUPABASE_URL).origin, cfg.SUPABASE_ANON_KEY);
              const { error } = await sb.from("mensajes").insert({
                nombre: String(datos.get("nombre") || "").trim(),
                correo: String(datos.get("correo") || "").trim(),
                asunto: String(datos.get("asunto") || "").trim(),
                mensaje: String(datos.get("mensaje") || "").trim()
              });
              if (error) throw error;
              alert("¡Gracias! Tu mensaje ha sido enviado.");
              form.reset();
            } catch (error) {
              console.error("SIMA: no se pudo enviar el mensaje", error);
              alert("No se pudo enviar tu mensaje. Inténtalo nuevamente.");
            } finally {
              button.disabled = false;
              button.textContent = "Enviar";
            }
          }}>
            <h3>Escríbenos</h3>
            <input type="text" name="nombre" placeholder="Nombre completo" required />
            <input type="email" name="correo" placeholder="Correo electrónico" required />
            <input type="text" name="asunto" placeholder="Asunto" required />
            <textarea name="mensaje" placeholder="Mensaje" rows="5" required></textarea>
            <button type="submit">Enviar</button>
          </form>
        </div>
      </section>

      <footer>
        <div className="container footer-content">
          <div className="brand">◉ <span>SIMA</span></div>
          <p>© 2026 Semillero de Investigación con IA Aplicada · Todos los derechos reservados</p>
          <div className="footer-links">
            <a href="#quienes-somos">Nosotros</a>
            <a href="#proyectos">Proyectos</a>
            <a href="#contactos">Contacto</a>
          </div>
        </div>
      </footer>

      <div
        className={`card-modal-overlay${activeCard ? " is-open" : ""}`}
        onClick={(e) => { if (e.target === e.currentTarget) closeModal(); }}
      >
        {activeCard && (
          <div className="card-modal" role="dialog" aria-modal="true">
            <button className="card-modal-close" aria-label="Cerrar" onClick={closeModal}>✕</button>
            <p className="eyebrow">SIIA</p>
            <h2>{activeCard.title}</h2>
            <div className="gold-line"></div>
            <p className="modal-body">{activeCard.detail}</p>
          </div>
        )}
      </div>
    </>
  );
}

const root = document.getElementById("root");
if (root) createRoot(root).render(<App />);
