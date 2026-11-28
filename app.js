/* =====================================================================
   WISH LIST — app.js (proyecto unido)
   Flujo: 01 La sala (lobby) → 02 El test → 03 El intercambio
   ===================================================================== */

// ---------- ESTADO GLOBAL ----------
const participantes = [];          // { nombre, anfitrion, estado } — se llena en la sala
const resultados = [];             // { nombre, perfil } — se llena al terminar cada turno
let currentPlayerIndex = 0;
let currentQuestionIndex = 0;
let lastActiveView = "view-lobby";
let ultimoGanador = null;
let scores = nuevoPuntaje();

function nuevoPuntaje() {
  return { Tech: 0, Creative: 0, Active: 0, Cozy: 0, Style: 0 };
}

function escapeHtml(texto) {
  const d = document.createElement("div");
  d.textContent = texto;
  return d.innerHTML;
}

// Banco de preguntas (duplica un objeto por cada pregunta hasta llegar a 20)
const questions = [
  {
    title: "Es viernes por la noche y tus planes se cancelan. ¿Qué pasa realmente en tu cabeza?",
    subtitle: "Sin compromisos ni alarmas para mañana: la noche entera es tuya.",
    options: [
      { letter: "A", title: "Modo inmersión digital", desc: "Explorar una app, ver reviews de gadgets o configurar algo en mi setup.", type: "Tech" },
      { letter: "B", title: "Noche de inspiración", desc: "Perfecto para adelantar un libro, dibujar o armar una playlist.", type: "Creative" },
      { letter: "C", title: "Energía sin pausa", desc: "Aprovecho para salir a correr de noche o preparar la mochila para mañana.", type: "Active" },
      { letter: "D", title: "Refugio total en casa", desc: "Pijama, algo rico de cenar y maratón de series bajo una cobija.", type: "Cozy" }
    ]
  },
  {
    title: "Te ganas un boleto de avión a cualquier destino. ¿Qué es lo primero que aseguras en tu equipaje de mano?",
    subtitle: "Ese indispensable que te salva el trayecto y dice mucho de ti.",
    options: [
      { letter: "A", title: "Mi kit tecnológico", desc: "Audífonos con cancelación de ruido, powerbank y cables.", type: "Tech" },
      { letter: "B", title: "Compañeros de viaje", desc: "Una libreta de apuntes, cámara o un buen libro para el vuelo.", type: "Creative" },
      { letter: "C", title: "Listo para explorar", desc: "Tenis cómodos, termo reutilizable y ropa ligera para caminar kilómetros.", type: "Active" },
      { letter: "D", title: "Siempre con presencia", desc: "Mis mejores outfits, lentes de sol y mi fragancia favorita.", type: "Style" }
    ]
  },
  {
    title: "Entras a una tienda departamental sin nada en mente. ¿Hacia qué pasillo caminas por instinto?",
    subtitle: "No importa por dónde comienzas. ¿A dónde vamos?",
    options: [
      { letter: "A", title: "El rincón gadget", desc: "Donde haya luces LED, pantallas, controles y cosas con botones.", type: "Tech" },
      { letter: "B", title: "Tesoros creativos", desc: "Papelería fina, libretas, plumas, vinilos o decoración curiosa.", type: "Creative" },
      { letter: "C", title: "Detalles de hogar", desc: "Tazas originales, cafeteras, velas aromáticas o cosas de cocina.", type: "Cozy" },
      { letter: "D", title: "Vitrina de estilo", desc: "Espejos, relojes, mochilas urbanas, gorras o accesorios llamativos.", type: "Style" }
    ]
  },
  {
    title: "Tu batería social está al 5%. ¿Cómo la recargas más rápido?",
    subtitle: "Más allá del precio, ¿qué hace que un detalle sea especial?",
    options: [
      { letter: "A", title: "Desconexión digital", desc: "Poniéndome los audífonos y sumergiéndome en internet o videojuegos.", type: "Tech" },
      { letter: "B", title: "Respiro al aire libre", desc: "Saliendo a caminar al parque, respirar aire fresco o hacer ejercicio.", type: "Active" },
      { letter: "C", title: "Pausa reconfortante", desc: "Preparándome un café o té caliente en silencio en mi rincón favorito.", type: "Cozy" },
      { letter: "D", title: "Ritual para mí", desc: "Dándome un baño largo, rutina de cuidado facial y arreglándome.", type: "Style" }
    ]
  },
  {
    title: "Si tu vida fuera una película, ¿Qué escena no podría faltar en el tráiler?",
    subtitle: "Esa toma épica en cámara lenta que  resume tu esencia.",
    options: [
        { letter: "A", title: "El taller del creador", desc: "Tú creando algo desde cero en un escritorio lleno de ideas y bocetos.", type: "Creative" },
        { letter: "B", title: "Conquistando la cima", desc: "Tú en la cima de un mirador o cruzando una meta con el viento en la cara.", type: "Active" },
        { letter: "C", title: "El alma de la casa:", desc: "Tú cocinando algo delicioso mientras tus amigos ríen en la sala.", type: "Cozy" },
        { letter: "D", title: "Pasarela urbana", desc: "Tú caminando por la ciudad con un look impecable.", type: "Style" }
    ]
  },
  {
    title: "Te regalan una caja misteriosa de tamaño mediano. Antes de abrirla, ¿qué desearías que pesara y sonara?",
    subtitle: "La agitas un poco junto a tu oído tratando de adivinar la sorpresa.",
    options: [
      { letter: "A", title: "Precisión electrónica", desc: "Algo sólido, compacto y con piezas tecnológicas adentro.", type: "Tech" },
      { letter: "B", title: "Encanto artesanal", desc: "Algo ligero, quizás de papel, madera o material artesanal.", type: "Creative" },
      { letter: "C", title: "Aprueba de todo", desc: "Algo resistente, metálico o pensado en aguantar golpes y uso rudo.", type: "Active" },
      { letter: "D", title: "Suavidad y aroma", desc: "Algo suave, acolchonado o que huela increible al destaparlo.", type: "Cozy" }
      ]
  },
  {
    title: "Tienes que esperar 45 minutos en una sala sin Wi-Fi. ¿Qué haces?",
    subtitle: "El reloj avanza lento y no hay datos móviles que te salven.",
    options: [
      { letter: "A", title: "Modo offline activado", desc: "Reviso configuraciones, fotos viejas o juegos offline en mi teléfono.", type: "Tech" },
      { letter: "B", title: "Mente en movimiento", desc: "Observo la arquitectura del lugar, hago garabatos o invento historias.", type: "Creative" },
      { letter: "C", title: "Cero sedentarismo", desc: "Me pongo de pie, estiro las piernas o doy vueltas para no estar quieto.", type: "Active" },
      { letter: "D", title: "Siempre en punto", desc: "Me acomodo el cabello, reviso mi reloj o planeo qué me pondré mañana.", type: "Style" }
    ]
  },
  {
    title: "Si pudieras mejorar una sola cosa de tu habitación hoy mismo, ¿qué elegirías?",
    subtitle: "Imagina que tienes presupuesto libre para darle un upgrade a tu espacio.",
    options: [  
    { letter: "A", title: "Setup de siguiente nivel", desc: "Mejor iluminación ambiental, mejor sonido o un escritorio más funcional.", type: "Tech" },
    { letter: "B", title: "Galería personal", desc: "Pósters, cuadros, repisas con libros o un toque más artístico.", type: "Creative" },
    { letter: "C", title: "Santuario del descanso", desc: "Una cama más cómoda, cojines extra o una estación de café/snacks.", type: "Cozy" },
    { letter: "D", title: "Vestidor de revista", desc: "Un clóset mejor organizado con exhibidores para mis accesorios.", type: "Style" }
    ]
  },
  {
    title: "Vas a organizar una reunión casual con amigos. ¿Cuál es tu rol natural?",
    subtitle: "Cada quien aporta su magia para que el plan salga perfecto.",
    options: [
      { letter: "A", title: "El DJ y soporte técnico", desc: "El que pone la música, conecta las bocinas y configura el entretenimiento.", type: "Tech" },
      { letter: "B", title: "El capitán de aventura", desc: "El que propone ir a un lugar abierto, hacer alguna actividad o reto físico.", type: "Active" },
      { letter: "C", title: "El anfitrión estrella", desc: "El que se encarga de la botana, las bebidas y la comodidad.", type: "Cozy" },
      { letter: "D", title: "El fotógrafo con estilo", desc: "El que llega puntual, impecable y toma las mejores fotos del grupo.", type: "Style" }
    ]
  },
  {
    title: "¿Qué detalle notas primero cuando conoces a alguien nuevo?",
    subtitle: "Esa primera impresión que capta tu radar al instante.",
    options: [
      { letter: "A", title: "Su vibra artística", desc: "Su forma de expresarse, sus gustos musicales o qué tan creativo es.", type: "Creative" },
      { letter: "B", title: "Su dinamismo", desc: "Su energía, postura y si parece alguien activo o aventurero.", type: "Active" },
      { letter: "C", title: "Su calidez humana", desc: "Su trato amable, su sonrisa y qué tan cómodo te hace sentir.", type: "Cozy" },
      { letter: "D", title: "Su sello personal", desc: "Sus tenis, su reloj, su perfume o cómo combinó su ropa.", type: "Style" }
    ]
  },
  {
    title: "Te sobran 2 horas libres a mitad de semana sin pendientes. ¿En qué se te va el tiempo?",
    subtitle: "Un regalo inesperado del reloj en medio de la rutina.",
    options: [
      { letter: "A", title: "Explorando novedades", desc: "Viendo reseñas, tutoriales o probando herramientas digitales nuevas.", type: "Tech" },
      { letter: "B", title: "Manos a la obra", desc: "Leyendo, editando fotos, tocando un instrumento o haciendo manualidades.", type: "Creative" },
      { letter: "C", title: "Cuerpo en acción", desc: "Entrenando, saliendo en bici o explorando una ruta nueva en la   ciudad.", type: "Active" },
      { letter: "D", title: "Alquimia casera", desc: "Probando una receta nueva o reorganizando mi espacio para estar más a gusto.", type: "Cozy" }
    ]
  },
  {
    title: "Si pudieras tener un superpoder práctico en la vida diaria, ¿cuál escogerías?",
    subtitle: "Nada de salvar el mundo: algo que te haga la vida increíble todos los días.",
    options: [
      { letter: "A", title: "Tecnopatía total", desc: "Controlar cualquier máquina o dispositivo electrónico con la mente.", type: "Tech" },
      { letter: "B", title: "Imaginación real", desc: "Materializar cualquier cosa que dibuje o imagine en segundos.", type: "Creative" },
      { letter: "C", title: "Estamina ilimitada", desc: "Tener resistencia física infinita y nunca cansarme al viajar o entrenar.", type: "Active" },
      { letter: "D", title: "Cambio de look instantáneo", desc: "Cambiar de atuendo y apariencia al instante según la ocasión.", type: "Style" }
    ]
  },
  {
    title: "Encuentras un billete olvidado en una chamarra vieja. ¿En qué gusto culposo lo gastas?",
    subtitle: "Dinero extra que no estaba en el presupuesto: cero culpas.",
    options: [
      { letter: "A", title: "Capricho tech", desc: "Un gadget curioso, un cable magnético o saldo digital.", type: "Tech" },
      { letter: "B", title: "Joya de colección", desc: "Un libro de edición bonita, plumones o un objeto de colección.", type: "Creative" },
      { letter: "C", title: "Antojo gourmet", desc: "Un postre artesanal, café de especialidad o algo rico para la casa.", type: "Cozy" },
      { letter: "D", title: "Toque de distinción", desc: "Un accesorio nuevo, lentes, gorra o algo que levante mi estilo.", type: "Style" }
    ]
  },
  {
    title: "¿Qué tipo de video te atrapa más cuando haces scroll en redes sociales?",
    subtitle: "Ese contenido que te hace detener el pulgar y verlo hasta el final.",
    options: [
      { letter: "A", title: "Setups y hacks", desc: "Setups minimalistas, trucos tecnológicos o gadgets poco conocidos.", type: "Tech" },
      { letter: "B", title: "Rutas y adrenalina", desc: "Paisajes extremos, rutinas de entrenamiento o viajes de mochila al hombro.", type: "Active" },
      { letter: "C", title: "Estética acogedora", desc: "Recetas rápidas, organización del hogar o ambientes súper acogedores.", type: "Cozy" },
      { letter: "D", title: "Inspiración de moda", desc: "Ideas de outfits, reseñas de perfumes o tendencias de estilo urbano.", type: "Style" }
    ]
  },
  {
    title: "Si tuvieras que abrir un pequeño negocio por diversión, ¿de qué sería?",
    subtitle: "Un proyecto donde disfrutarías cada minuto detrás del mostrador.",
    options: [
      { letter: "A", title: "Rincón de arte y letras", desc: "Un estudio de diseño, librería independiente o taller de arte.", type: "Creative" },
      { letter: "B", title: "Base de expediciones", desc: "Una agencia de ecoturismo, gimnasio boutique o tienda de campismo.", type: "Active" },
      { letter: "C", title: "Refugio con aroma a café", desc: "Una cafetería acogedora, panadería artesanal o tienda de decoración.", type: "Cozy" },
      { letter: "D", title: "Concept store de estilo", desc: "Una boutique de accesorios, estudio de imagen o marca de ropa.", type: "Style" }
    ]
  },
  {
    title: "¿Cuál es tu mayor enemigo en un día cualquiera?",
    subtitle: "Eso que te arruina el humor más rápido de lo que quisieras.",
    options: [
      { letter: "A", title: "Batería al 1%", desc: "Que se vaya la luz, falle el internet o quedarme sin batería al 1%.", type: "Tech" },
      { letter: "B", title: "La monotonía", desc: "El bloqueo mental o hacer tareas repetitivas sin espacio para inventar.", type: "Creative" },
      { letter: "C", title: "Estar atrapado", desc: "Estar encerrado todo el día en una silla sin poder moverme.", type: "Active" },
      { letter: "D", title: "Perder mi confort", desc: "El frío, el ruido excesivo o no tener nada rico para picar en casa.", type: "Cozy" }
    ]
  },
  {
    title: "Elige el objeto que nunca prestarías aunque te lo pida tu mejor amigo",
    subtitle: "Hay límites sagrados y este objeto es intocable.",
    options: [
      { letter: "A", title: "Mi equipo principal", desc: "Mis audífonos principales, mi consola o mi cargador rápido.", type: "Tech" },
      { letter: "B", title: "Mis herramientas creativas", desc: "Mi libreta personal, mis herramientas de dibujo o mi libro favorito..", type: "Creative" },
      { letter: "C", title: "Mi equipo de batalla", desc: "Mi botella térmica, mi mochila de batalla o mi equipo deportivo.", type: "Active" },
      { letter: "D", title: "Mi pieza insignia", desc: "Mi perfume favorito, mi reloj o esa prenda que me queda perfecta.", type: "Style" }
    ]
  },
  {
    title: "¿Qué aroma o sensación asocias inmediatamente con un 'buen día'?",
    subtitle: "Ese estímulo sensorial que te saca una sonrisa automática.",
    options: [
      { letter: "A", title: "Unboxing recién abierto", desc: "El olor a caja nueva cuando abres un aparato electrónico recién comprado.", type: "Tech" },
      { letter: "B", title: "Aroma a taller y bosque", desc: "El olor a papel nuevo, madera, pintura o tierra mojada.", type: "Creative" },
      { letter: "C", title: "Calidez de hogar", desc: "El olor a café recién hecho, pan horneado o sábanas limpias.", type: "Cozy" },
      { letter: "D", title: "Frescura antes de salir", desc: "El aroma de una fragancia fresca justo antes de salir de casa.", type: "Style" }
    ]
  },
  {
    title: "Te invitan a pasar un fin de semana en una cabaña en el bosque. ¿Cuál es tu reacción?",
    subtitle: "Naturaleza, aire frío y cero ciudad por 48 horas.",
    options: [
      { letter: "A", title: "Prevenido con entretenimiento", desc: "¿Hay buena señal o llevo películas descargadas y una bocina portátil?", type: "Tech" },
      { letter: "B", title: "Listo para el sendero", desc: "¡Sí! Hay que buscar senderos para caminar y ver el amanecer.", type: "Active" },
      { letter: "C", title: "El alma de la fogata:", desc: "Yo llevo juegos de mesa, malvaviscos y todo para hacer chocolate caliente.", type: "Cozy" },
      { letter: "D", title: "Estética de montaña", desc: "Voy, pero déjame armar mis outfits de invierno para las fotos.", type: "Style" }
    ]
  },
  {
    title: "Para cerrar: si pudieras describir tu vibra actual en una sola frase, ¿cuál sería?",
    subtitle: "Última pregunta. Quédate con la frase que más resuene contigo hoy.",
    options: [
      { letter: "A", title: "Curiosidad creativa", desc: "Mente inquieta siempre buscando inspiración.", type: "Creative" },
      { letter: "B", title: "Espíritu imparable", desc: "En movimiento constante, listo para la siguiente aventura.", type: "Active" },
      { letter: "C", title: "Calma absoluta", desc: "Modo tranquilo, disfrutando los pequeños placeres.", type: "Cozy" },
      { letter: "D", title: "Esencia propia", desc: "Con estilo propio y cuidando cada detalle.", type: "Style" }
    ]
  }


];

// Perfiles y regalos recomendados
const profiles = {
  Tech: {
    tagline: "Tu curiosidad siempre está un paso adelante.",
    desc: "Te gustan las ideas inteligentes, descubrir novedades y hacer que lo cotidiano funcione mejor.",
    tags: ["Curiosidad", "Innovación", "Utilidad"],
    gifts: [
      { tag: "DETALLE ACCESIBLE", name: "Soporte para celular", desc: "Un lugar práctico para tus videollamadas o tu escritorio." },
      { tag: "DETALLE ACCESIBLE", name: "Organizador de cables", desc: "Pequeño, útil y perfecto para tener todo en orden." },
      { tag: "REGALO ESPECIAL", name: "Audífonos inalámbricos", desc: "Para acompañar tus playlists, juegos y nuevos descubrimientos." }
    ]
  },
  Creative: {
    tagline: "Ves posibilidades donde otros ven cosas.",
    desc: "Te inspira experimentar, darle tu toque a todo y convertir una idea pequeña en algo muy tuyo.",
    tags: ["Imaginación", "Color", "Expresión"],
    gifts: [
      { tag: "DETALLE ACCESIBLE", name: "Libreta de bocetos", desc: "Espacio en blanco para todas esas ideas que vienen." },
      { tag: "PARA EXPLORAR", name: "Set de acuarelas", desc: "Una invitación a probar, mezclar y crear sin reglas." },
      { tag: "UNA EXPERIENCIA", name: "Taller creativo", desc: "Cerámica, ilustración o una nueva técnica por descubrir." }
    ]
  },
  Active: {
    tagline: "Tu mejor versión está en movimiento.",
    desc: "Disfrutas los nuevos retos, los planes al aire libre y todo lo que te invita a salir de la rutina.",
    tags: ["Energía", "Aventura", "Movimiento"],
    gifts: [
      { tag: "DETALLE ACCESIBLE", name: "Botella reutilizable", desc: "Tu compañera para entrenar o salir de paseo." },
      { tag: "PARA CADA PLAN", name: "Mochila ligera", desc: "Para llevar lo necesario en tu próxima escapada." },
      { tag: "UNA EXPERIENCIA", name: "Clase o experiencia deportiva", desc: "Una oportunidad de probar un reto diferente." }
    ]
  },
  Cozy: {
    tagline: "Tu superpoder es saber disfrutar la calma.",
    desc: "Valoras los pequeños rituales, los espacios acogedores y esos detalles que convierten casa en hogar.",
    tags: ["Calma", "Confort", "Rituales"],
    gifts: [
      { tag: "DETALLE ACCESIBLE", name: "Vela aromática", desc: "Un detalle cálido para acompañar tus pausas." },
      { tag: "UN PEQUEÑO RITUAL", name: "Taza y selección de té", desc: "Un nuevo ritual para tus tardes sin prisa." },
      { tag: "CONFORT EXTRA", name: "Manta suave", desc: "La pieza que faltaba para tu rincón favorito." }
    ]
  },
  Style: {
    tagline: "Tu personalidad está en los detalles.",
    desc: "Te gusta expresarte con lo que eliges, encontrar piezas especiales y dar tu propio giro a las tendencias.",
    tags: ["Estética", "Detalles", "Identidad"],
    gifts: [
      { tag: "DETALLE ACCESIBLE", name: "Pañuelo estampado", desc: "Un toque de color para reinventar tus combinaciones." },
      { tag: "CON PERSONALIDAD", name: "Accesorio de diseño", desc: "Una pieza diferente que conecte con tu estilo." },
      { tag: "A TU ELECCIÓN", name: "Tarjeta de tu tienda favorita", desc: "La libertad de elegir eso que ya tenías en mente." }
    ]
  }
};

// =====================================================================
//  NAVEGACIÓN ENTRE PANTALLAS
// =====================================================================
const MIN_PARTICIPANTES = 3;

// Paso del indicador superior que corresponde a cada pantalla
const pasoPorVista = {
  "view-lobby": 1,
  "view-home": 1,
  "view-turn-intro": 2,
  "view-quiz": 2,
  "view-privacy": 2,
  "view-result": 2,
  "view-pause": 3,
  "view-final": 3,
  "view-draw-setup": 3,
  "view-draw-turn": 3,
  "view-draw-reveal": 3,
  "view-draw-done": 3
};

function showView(viewId) {
  document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
  document.getElementById(viewId).classList.add("active");

  if (viewId !== "view-privacy") lastActiveView = viewId;

  // El catálogo nunca debe quedar abierto fuera de la pantalla de resultado
  if (viewId !== "view-result") cerrarCatalogo();

  // El botón "Ocultar pantalla" solo aparece en preguntas y resultado
  document.getElementById("btn-hide-screen")
    .classList.toggle("hidden", !(viewId === "view-quiz" || viewId === "view-result" || viewId === "view-draw-reveal"));

  // Indicador de pasos
  const paso = pasoPorVista[viewId] || 1;
  document.querySelectorAll(".step").forEach(s => {
    s.classList.toggle("active", Number(s.dataset.step) === paso);
  });

  // Texto del pie de página
  document.getElementById("footer-right").textContent =
    viewId === "view-lobby"
      ? "Un dispositivo. Un turno a la vez. Cero spoilers."
      : "MODO PERSONAL · Solo tú deberías ver esta pantalla";

  window.scrollTo(0, 0);
}

// =====================================================================
//  PASO 01 — LA SALA (LOBBY)
// =====================================================================
const coloresAvatar = [
  { bg: "#d6e4ff", text: "#2b4c7e" },
  { bg: "#fadce6", text: "#8a2b4b" },
  { bg: "#d4f5df", text: "#1e7e43" },
  { bg: "#fde6d2", text: "#8f4b14" },
  { bg: "#e4d9ff", text: "#4f3cc9" }
];

const listaEl = document.getElementById("participants-list");
const addForm = document.getElementById("add-form");
const inputNombre = document.getElementById("new-name");
const btnShowAdd = document.getElementById("btn-show-add");
const btnConfirmAdd = document.getElementById("btn-confirm-add");
const btnCancelAdd = document.getElementById("btn-cancel-add");
const btnStart = document.getElementById("btn-start");
const errorMsg = document.getElementById("error-msg");
const startErrorMsg = document.getElementById("start-error-msg");

let procesandoRegistro = false;

function renderizarLista() {
  listaEl.innerHTML = "";
  let listos = 0;

  participantes.forEach((p, index) => {
    if (p.estado === "listo") listos++;
    const color = coloresAvatar[index % coloresAvatar.length];
    const nombreSeguro = escapeHtml(p.nombre);

    const li = document.createElement("li");
    li.className = "participant-card";
    li.innerHTML = `
      <div class="user-info">
        <div class="avatar" style="background-color: ${color.bg}; color: ${color.text};">
          ${escapeHtml(p.nombre.charAt(0).toUpperCase())}
        </div>
        <span>${nombreSeguro}</span>
        ${p.anfitrion ? '<span class="host-badge">Anfitrión</span>' : ""}
      </div>
      <span class="status-ready">Listo ✓</span>
    `;
    listaEl.appendChild(li);
  });

  document.getElementById("count-text").textContent = `${listos}/${participantes.length}`;
  document.getElementById("badge-counter").textContent = `${listos} / ${participantes.length} LISTOS`;
}

btnShowAdd.addEventListener("click", () => {
  addForm.classList.remove("hidden");
  btnShowAdd.classList.add("hidden");
  inputNombre.focus();
  errorMsg.textContent = "";
});

btnCancelAdd.addEventListener("click", () => {
  addForm.classList.add("hidden");
  btnShowAdd.classList.remove("hidden");
  inputNombre.value = "";
  errorMsg.textContent = "";
});

function liberarBoton() {
  setTimeout(() => {
    procesandoRegistro = false;
    btnConfirmAdd.disabled = false;
  }, 300);
}

function agregarParticipante() {
  if (procesandoRegistro) return;            // evita clics repetidos
  procesandoRegistro = true;
  btnConfirmAdd.disabled = true;

  const nombreLimpio = inputNombre.value.trim();
  errorMsg.textContent = "";
  startErrorMsg.textContent = "";

  if (nombreLimpio === "") {
    errorMsg.textContent = "⚠️ El nombre no puede estar vacío.";
    liberarBoton();
    return;
  }

  const yaExiste = participantes.some(
    p => p.nombre.toLowerCase() === nombreLimpio.toLowerCase()
  );
  if (yaExiste) {
    errorMsg.textContent = "⚠️ Ese nombre ya está registrado en la sala.";
    liberarBoton();
    return;
  }

  participantes.push({
    nombre: nombreLimpio,
    anfitrion: participantes.length === 0,   // el primero es Anfitrión
    estado: "listo"
  });

  inputNombre.value = "";
  addForm.classList.add("hidden");
  btnShowAdd.classList.remove("hidden");
  renderizarLista();
  liberarBoton();
}

btnConfirmAdd.addEventListener("click", agregarParticipante);
inputNombre.addEventListener("keydown", (e) => {
  if (e.key === "Enter") agregarParticipante();
});

// Pasa de la sala al test (mínimo 3 participantes)
btnStart.addEventListener("click", () => {
  startErrorMsg.textContent = "";

  if (participantes.length < MIN_PARTICIPANTES) {
    startErrorMsg.textContent =
      `⚠️ Se necesitan al menos ${MIN_PARTICIPANTES} participantes para iniciar (tienes ${participantes.length}).`;
    return;
  }

  try {
    localStorage.setItem("participantesSala", JSON.stringify(participantes));
  } catch (e) { /* si el navegador bloquea el almacenamiento, seguimos sin guardar */ }

  resultados.length = 0;
  prepararPantallaInicio();
  showView("view-home");
});

// Rellena la pantalla de bienvenida del test con los datos reales de la sala
function prepararPantallaInicio() {
  document.getElementById("pill-questions").textContent = `${questions.length} preguntas`;
  document.getElementById("home-note").innerHTML =
    `Participantes: <strong>${participantes.map(p => escapeHtml(p.nombre)).join(", ")}</strong>.<br>` +
    `Responde a solas y oculta tu resultado antes de pasar el dispositivo.`;
}

// =====================================================================
//  PASO 02 — EL TEST
// =====================================================================
function startFlow() {
  currentPlayerIndex = 0;
  prepareTurn();
}

function prepareTurn() {
  currentQuestionIndex = 0;
  scores = nuevoPuntaje();
  document.getElementById("intro-player-name").textContent = participantes[currentPlayerIndex].nombre;
  document.getElementById("intro-player-num").textContent = String(currentPlayerIndex + 1).padStart(2, "0");
  showView("view-turn-intro");
}

function beginQuestions() {
  renderQuestion();
  showView("view-quiz");
}

// Inyecta la pregunta actual y sus botones en el HTML
function renderQuestion() {
  const q = questions[currentQuestionIndex];
  const player = participantes[currentPlayerIndex].nombre;
  const numStr = String(currentQuestionIndex + 1).padStart(2, "0");
  const totalStr = String(questions.length).padStart(2, "0");

  document.getElementById("quiz-player-badge").textContent = `TURNO DE ${player}`;
  document.getElementById("quiz-counter").textContent = `PREGUNTA ${numStr} / ${totalStr}`;
  document.getElementById("question-title").textContent = q.title;
  document.getElementById("question-subtitle").textContent = q.subtitle;

  const container = document.getElementById("options-container");
  container.innerHTML = "";

  q.options.forEach(opt => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.innerHTML = `
      <span class="option-letter">${opt.letter}</span>
      <div class="option-content">
        <span class="option-title">${opt.title}</span>
        <span class="option-desc">${opt.desc}</span>
      </div>
      <span>→</span>
    `;
    btn.onclick = () => selectOption(opt.type);
    container.appendChild(btn);
  });
}

function selectOption(type) {
  scores[type]++;
  currentQuestionIndex++;
  currentQuestionIndex < questions.length ? renderQuestion() : showResult();
}

// HTML de las 3 ideas de regalo de un perfil
function htmlRegalos(gifts) {
  return gifts.map((g, i) => `
    <div class="gift-item">
      <span class="gift-num">0${i + 1}</span>
      <div>
        <span class="eyebrow">${g.tag}</span>
        <strong>${g.name}</strong>
        <p class="caption">${g.desc}</p>
      </div>
    </div>
  `).join("");
}

// =====================================================================
//  CATÁLOGO Y LISTA DE DESEOS (se arma cuando sale el resultado)
// =====================================================================
// Para usar fotos reales: agrega "img: 'imagenes/archivo.jpg'" y cambia
// el <div class="product-img"> de htmlProducto() por un <img>.
/* const CATALOGO = [
  { id: 1,  perfil: "Tech",     emoji: "📱", nombre: "Soporte para celular",          precio: 189, desc: "Un lugar práctico para tus videollamadas o tu escritorio." },
  { id: 2,  perfil: "Tech",     emoji: "🔌", nombre: "Organizador de cables",         precio: 149, desc: "Pequeño, útil y perfecto para tener todo en orden." },
  { id: 3,  perfil: "Tech",     emoji: "🎧", nombre: "Audífonos inalámbricos",        precio: 899, desc: "Para acompañar tus playlists, juegos y nuevos descubrimientos." },
  { id: 4,  perfil: "Creative", emoji: "📓", nombre: "Libreta de bocetos",            precio: 129, desc: "Espacio en blanco para todas esas ideas que vienen." },
  { id: 5,  perfil: "Creative", emoji: "🎨", nombre: "Set de acuarelas",              precio: 349, desc: "Una invitación a probar, mezclar y crear sin reglas." },
  { id: 6,  perfil: "Creative", emoji: "🏺", nombre: "Taller creativo",               precio: 699, desc: "Cerámica, ilustración o una nueva técnica por descubrir." },
  { id: 7,  perfil: "Active",   emoji: "🥤", nombre: "Botella reutilizable",          precio: 259, desc: "Tu compañera para entrenar o salir de paseo." },
  { id: 8,  perfil: "Active",   emoji: "🎒", nombre: "Mochila ligera",                precio: 549, desc: "Para llevar lo necesario en tu próxima escapada." },
  { id: 9,  perfil: "Active",   emoji: "🧗", nombre: "Clase o experiencia deportiva", precio: 450, desc: "Una oportunidad de probar un reto diferente." },
  { id: 10, perfil: "Cozy",     emoji: "🕯️", nombre: "Vela aromática",                precio: 199, desc: "Un detalle cálido para acompañar tus pausas." },
  { id: 11, perfil: "Cozy",     emoji: "🍵", nombre: "Taza y selección de té",        precio: 279, desc: "Un nuevo ritual para tus tardes sin prisa." },
  { id: 12, perfil: "Cozy",     emoji: "🧸", nombre: "Manta suave",                   precio: 459, desc: "La pieza que faltaba para tu rincón favorito." },
  { id: 13, perfil: "Style",    emoji: "🧣", nombre: "Pañuelo estampado",             precio: 169, desc: "Un toque de color para reinventar tus combinaciones." },
  { id: 14, perfil: "Style",    emoji: "👜", nombre: "Accesorio de diseño",           precio: 389, desc: "Una pieza diferente que conecte con tu estilo." },
  { id: 15, perfil: "Style",    emoji: "🎁", nombre: "Tarjeta de tu tienda favorita", precio: 500, desc: "La libertad de elegir eso que ya tenías en mente." }
]; */

let CATALOGO = [];
async function cargarCatalogoDesdeBD() {
  try {
    const res = await fetch('/api/productos');
    CATALOGO = await res.json();
  } catch (e) {
    console.error('Error cargando productos desde BD:', e);
  }
}
cargarCatalogoDesdeBD();

htmlProducto

let listaDeseos = [];            // ids de productos de quien está en turno
let filtroCatalogo = "Todos";

const formatoPrecio = n => "$" + n.toLocaleString("es-MX");
const productoPorId = id => CATALOGO.find(p => p.id === id);

// HTML de un producto (conBoton = true muestra "Quitar")
function htmlProducto(p, conBoton) {
  return `
    <div class="wish-item">
      <img class="product-img theme-${p.perfil}" src="${escapeHtml(p.img)}" alt="${escapeHtml(p.nombre)}" loading="lazy">
      <div class="wish-info">
        <span class="eyebrow">${p.perfil}</span>
        <strong>${p.nombre}</strong>
        <p class="caption">${p.desc}</p>
      </div>
      <div class="wish-side">
        <span class="wish-price">${formatoPrecio(p.precio)}</span>
        ${conBoton ? `<button type="button" class="btn-remove" onclick="quitarDeseo(${p.id})">Quitar</button>` : ""}
      </div>
    </div>
  `;
}

function renderListaDeseos() {
  const items = listaDeseos.map(productoPorId).filter(Boolean);
  document.getElementById("gifts-container").innerHTML = items.length
    ? items.map(p => htmlProducto(p, true)).join("")
    : '<p class="wish-empty">Tu lista está vacía. Agrega ideas desde el catálogo.</p>';
  // Si el index.html no es el nuevo, estos elementos no existen: no truena
  const elCount = document.getElementById("wish-count");
  const elTotal = document.getElementById("wish-total");
  const elError = document.getElementById("wish-error");
  if (elCount) elCount.textContent = items.length;
  if (elTotal) elTotal.textContent = formatoPrecio(items.reduce((suma, p) => suma + p.precio, 0));
  if (elError) elError.textContent = "";
}

function quitarDeseo(id) {
  listaDeseos = listaDeseos.filter(x => x !== id);
  renderListaDeseos();
  renderCatalogo();
}

// En el catálogo el mismo botón agrega o quita
function alternarDeseo(id) {
  if (listaDeseos.includes(id)) listaDeseos = listaDeseos.filter(x => x !== id);
  else listaDeseos.push(id);
  renderListaDeseos();
  renderCatalogo();
}

function abrirCatalogo() {
  filtroCatalogo = "Todos";
  renderCatalogo();
  document.getElementById("catalog-modal").classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

function cerrarCatalogo() {
  const modal = document.getElementById("catalog-modal");
  if (!modal) return;
  modal.classList.add("hidden");
  document.body.style.overflow = "";
}

function filtrarCatalogo(f) {
  filtroCatalogo = f;
  renderCatalogo();
}

function renderCatalogo() {
  const filtros = ["Todos", ...Object.keys(profiles)];
  document.getElementById("catalog-filters").innerHTML = filtros
    .map(f => `<button type="button" class="chip ${f === filtroCatalogo ? "on" : ""}" onclick="filtrarCatalogo('${f}')">${f}</button>`)
    .join("");

  document.getElementById("catalog-list").innerHTML = CATALOGO
    .filter(p => filtroCatalogo === "Todos" || p.perfil === filtroCatalogo)
    .map(p => {
      const agregado = listaDeseos.includes(p.id);
      return `
        <div class="catalog-item">
          <img class="product-img sm theme-${p.perfil}" src="${escapeHtml(p.img)}" alt="${escapeHtml(p.nombre)}" loading="lazy">
          <div>
            <strong>${p.nombre}</strong>
            <p class="caption">${p.desc}</p>
            <span class="wish-price">${formatoPrecio(p.precio)}</span>
          </div>
          <button type="button" class="btn-catalog ${agregado ? "added" : ""}" onclick="alternarDeseo(${p.id})">
            ${agregado ? "Añadido ✓ · Quitar" : "Agregar"}
          </button>
        </div>`;
    }).join("");
}

// Esc cierra el catálogo
document.addEventListener("keydown", e => { if (e.key === "Escape") cerrarCatalogo(); });

// Calcula el perfil ganador y aplica su tema visual
function showResult() {
  const winner = Object.keys(scores).reduce((a, b) => scores[a] >= scores[b] ? a : b);
  const data = profiles[winner];
  const total = questions.length;
  ultimoGanador = winner;

  document.getElementById("result-theme-card").className = `card theme-${winner}`;
  document.getElementById("result-answered-badge").textContent = `SOLO PARA TI · ${total}/${total} RESPONDIDAS`;
  document.getElementById("result-name").textContent = winner;
  document.getElementById("result-tagline").textContent = data.tagline;
  document.getElementById("result-desc").textContent = data.desc;

  document.getElementById("result-tags").innerHTML = data.tags
    .map(t => `<span class="pill white-pill">${t}</span>`)
    .join("");

  // La lista arranca con las 3 ideas de su personalidad; puede quitar o agregar
  listaDeseos = CATALOGO.filter(p => p.perfil === winner).map(p => p.id);
  renderListaDeseos();

  showView("view-result");
}

function togglePrivacy(hide) {
  showView(hide ? "view-privacy" : lastActiveView);
}

// =====================================================================
//  PASO 03 — EL INTERCAMBIO
// =====================================================================
function guardarResultados() {
  try {
    localStorage.setItem("resultadosSala", JSON.stringify(resultados));
  } catch (e) { /* sin almacenamiento disponible */ }
}

function finishTurn() {
  if (listaDeseos.length === 0) {
    const elError = document.getElementById("wish-error");
    if (elError) elError.textContent = "⚠️ Agrega al menos una idea a tu lista para continuar.";
    return;
  }
  cerrarCatalogo();

  // Guardamos el perfil y la lista de quien acaba de terminar (sin mostrarlos en pantalla)
  resultados.push({
    nombre: participantes[currentPlayerIndex].nombre,
    perfil: ultimoGanador,
    deseos: [...listaDeseos]
  });
  guardarResultados();

  if (currentPlayerIndex < participantes.length - 1) {
    document.getElementById("pause-next-num").textContent =
      String(currentPlayerIndex + 2).padStart(2, "0");
    showView("view-pause");
  } else {
    document.getElementById("final-text").textContent =
      `Los ${participantes.length} participantes completaron su test. Ahora empieza la parte bonita: elegir un regalo.`;
    showView("view-final");
  }
}

function nextParticipant() {
  currentPlayerIndex++;
  prepareTurn();
}

// Vuelve a la sala (se conservan los participantes)
function resetAll() {
  currentPlayerIndex = 0;
  currentQuestionIndex = 0;
  resultados.length = 0;
  guardarResultados();
  sorteo.parejas = [];
  sorteo.turno = 0;
  renderizarLista();
  showView("view-lobby");
}

// =====================================================================
//  PASO 03 — EL SORTEO
//  1) Configura y registra  2) Cada quien ve su asignación  3) Listo
// =====================================================================
const sorteo = {
  seleccion: new Set(),   // nombres marcados para participar
  parejas: [],            // [{ de: "Ana", para: "Mateo" }, ...] en orden de turno
  turno: 0
};

// ---- Paso 1: configurar ----
function abrirConfiguracionSorteo() {
  sorteo.seleccion = new Set(participantes.map(p => p.nombre));   // todos marcados por defecto
  sorteo.parejas = [];
  sorteo.turno = 0;
  document.getElementById("draw-error").textContent = "";
  renderSeleccionSorteo();
  showView("view-draw-setup");
}

function renderSeleccionSorteo() {
  const cont = document.getElementById("draw-list");
  cont.innerHTML = "";

  participantes.forEach(p => {
    const marcado = sorteo.seleccion.has(p.nombre);

    const label = document.createElement("label");
    label.className = "select-item" + (marcado ? " selected" : "");

    const input = document.createElement("input");
    input.type = "checkbox";
    input.checked = marcado;
    input.addEventListener("change", () => {
      if (input.checked) sorteo.seleccion.add(p.nombre);
      else sorteo.seleccion.delete(p.nombre);
      label.classList.toggle("selected", input.checked);
      document.getElementById("draw-error").textContent = "";
      actualizarContadorSorteo();
    });

    const check = document.createElement("span");
    check.className = "select-check";
    check.textContent = "✓";

    const nombre = document.createElement("span");
    nombre.textContent = p.nombre;

    label.append(input, check, nombre);
    cont.appendChild(label);
  });

  actualizarContadorSorteo();
}

function actualizarContadorSorteo() {
  const n = sorteo.seleccion.size;
  document.getElementById("draw-count").textContent =
    `${n} ${n === 1 ? "seleccionado" : "seleccionados"}`;
}

// ---- Algoritmo de asignación aleatoria ----
// Fisher–Yates: mezcla una copia de la lista
function mezclar(lista) {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Devuelve [{ de, para }] donde nadie se regala a sí mismo y cada persona
// regala a una sola y recibe de una sola (un "desarreglo" aleatorio).
function generarEmparejamientos(nombres) {
  for (let intento = 0; intento < 1000; intento++) {
    const receptores = mezclar(nombres);
    if (nombres.every((n, i) => n !== receptores[i])) {
      return nombres.map((n, i) => ({ de: n, para: receptores[i] }));
    }
  }
  // Respaldo (casi nunca se usa): un solo ciclo, siempre válido
  const orden = mezclar(nombres);
  return orden.map((n, i) => ({ de: n, para: orden[(i + 1) % orden.length] }));
}

function iniciarSorteo() {
  const errorEl = document.getElementById("draw-error");
  errorEl.textContent = "";

  const nombres = participantes.map(p => p.nombre).filter(n => sorteo.seleccion.has(n));
  if (nombres.length < MIN_PARTICIPANTES) {
    errorEl.textContent =
      `⚠️ Selecciona al menos ${MIN_PARTICIPANTES} participantes (tienes ${nombres.length}).`;
    return;
  }

  sorteo.parejas = generarEmparejamientos(nombres);
  sorteo.turno = 0;

  try {
    localStorage.setItem("sorteoSala", JSON.stringify(sorteo.parejas));
  } catch (e) { /* sin almacenamiento disponible */ }

  prepararTurnoSorteo();
}

// ---- Paso 2: cada persona ve su asignación en privado ----
function prepararTurnoSorteo() {
  const pareja = sorteo.parejas[sorteo.turno];
  document.getElementById("draw-turn-name").textContent = pareja.de;
  document.getElementById("draw-turn-num").textContent = String(sorteo.turno + 1).padStart(2, "0");
  showView("view-draw-turn");
}

function verAsignacion() {
  const pareja = sorteo.parejas[sorteo.turno];
  const registro = resultados.find(r => r.nombre === pareja.para);
  const data = registro ? profiles[registro.perfil] : null;

  document.getElementById("draw-receiver-name").textContent = pareja.para;
  document.getElementById("draw-reveal-card").className =
    registro ? `card theme-${registro.perfil}` : "card";

  if (data) {
    document.getElementById("draw-receiver-tagline").textContent =
      `Personalidad ${registro.perfil}: ${data.tagline}`;
    document.getElementById("draw-receiver-desc").textContent = data.desc;
    document.getElementById("draw-receiver-tags").innerHTML =
      data.tags.map(t => `<span class="pill white-pill">${t}</span>`).join("");
    // Muestra la lista que armó esa persona (si no hay, las ideas de su perfil)
    const deseos = (registro.deseos || []).map(productoPorId).filter(Boolean);
    document.getElementById("draw-gifts").innerHTML = deseos.length
      ? deseos.map(p => htmlProducto(p, false)).join("")
      : htmlRegalos(data.gifts);
  } else {
    // Si esta persona no tiene test guardado, mostramos solo el nombre
    document.getElementById("draw-receiver-tagline").textContent = "";
    document.getElementById("draw-receiver-desc").textContent = "";
    document.getElementById("draw-receiver-tags").innerHTML = "";
    document.getElementById("draw-gifts").innerHTML = "";
  }

  showView("view-draw-reveal");
}

function terminarTurnoSorteo() {
  sorteo.turno++;
  if (sorteo.turno < sorteo.parejas.length) {
    prepararTurnoSorteo();
  } else {
    // Cerramos ocultando el resumen por si venía abierto de un sorteo anterior
    document.getElementById("draw-summary").classList.add("hidden");
    document.getElementById("draw-summary-note").classList.add("hidden");
    document.getElementById("btn-toggle-summary").textContent = "Ver emparejamientos (solo anfitrión)";
    showView("view-draw-done");
  }
}

// ---- Paso 3: resumen opcional para el anfitrión ----
function mostrarResumenSorteo() {
  const lista = document.getElementById("draw-summary");
  const nota = document.getElementById("draw-summary-note");
  const btn = document.getElementById("btn-toggle-summary");
  const oculto = lista.classList.contains("hidden");

  if (oculto) {
    lista.innerHTML = sorteo.parejas
      .map(p => `<li><strong>${escapeHtml(p.de)}</strong> <span>→</span> ${escapeHtml(p.para)}</li>`)
      .join("");
  }
  lista.classList.toggle("hidden", !oculto);
  nota.classList.toggle("hidden", !oculto);
  btn.textContent = oculto ? "Ocultar emparejamientos" : "Ver emparejamientos (solo anfitrión)";
}

// ---------- ARRANQUE ----------
renderizarLista();
showView("view-lobby");

async function generarReciboCompra() {
  const btn = document.getElementById('btn-generate-ticket');
  const box = document.getElementById('receipt-box');
  if (btn && btn.disabled) return;

  const pareja = sorteo.parejas[sorteo.turno];
  const registro = resultados.find(r => r.nombre === pareja.para);
  const deseosIds = registro ? (registro.deseos || []) : [];

  if (deseosIds.length === 0) {
    box.classList.remove('hidden');
    box.innerHTML = `<p class="error-text text-center">no hay regalos seleccionados</p>`;
    return;
  }

  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Generando ticket...';
  }

  const mapa = new Map();
  deseosIds.forEach(id => {
    const prod = productoPorId(id);
    if (!prod) return;
    if (!mapa.has(id)) mapa.set(id, { ...prod, cantidad: 0, subtotal: 0 });
    const item = mapa.get(id);
    item.cantidad += 1;
    item.subtotal = item.cantidad * item.precio;
  });

  const items = Array.from(mapa.values());
  const sala = document.querySelector('.room-badge').textContent.replace('SALA:', '').trim();

  try {
    const res = await fetch('/api/compras', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sala, participante: pareja.para, metodo_pago: 'tarjeta_credito', items })
    });
    if (!res.ok) throw new Error('Error al guardar compra');
    const ticket = await res.json();

    box.classList.remove('hidden');
    box.innerHTML = `
      <div class="ticket-vertical">
        <div class="ticket-head">
          <strong>WISH LIST · TICKET DE COMPRA</strong>
          <span>Folio: ${ticket.folio}</span>
          <span>Sala: ${ticket.sala}</span>
          <span>Regalo para: ${escapeHtml(ticket.participante)}</span>
          <span>${ticket.fecha}</span>
        </div>
        <hr class="ticket-line">
        <div class="ticket-items">
          ${ticket.items.map(i => `
            <div class="ticket-row">
              <span>${i.cantidad}x ${escapeHtml(i.nombre)}</span>
              <strong>${formatoPrecio(i.subtotal)}</strong>
            </div>
          `).join('')}
        </div>
        <hr class="ticket-line">
        <div class="ticket-total">
          <span>TOTAL A PAGAR</span>
          <strong>${formatoPrecio(ticket.total)}</strong>
        </div>
        <p class="caption text-center mt-1">Presenta este ticket en caja</p>
      </div>
    `;

    if (btn) btn.textContent = '✓ Ticket generado';
  } catch (err) {
    if (btn) {
      btn.disabled = false;
      btn.textContent = '🧾 Generar ticket de compra';
    }
    box.classList.remove('hidden');
    box.innerHTML = `<p class="error-text text-center">No se pudo generar el ticket. Intenta de nuevo.</p>`;
  }
}

function limpiarTicketTurno() {
  const box = document.getElementById('receipt-box');
  const btn = document.getElementById('btn-generate-ticket');
  if (box) {
    box.classList.add('hidden');
    box.innerHTML = '';
  }
  if (btn) {
    btn.disabled = false;
    btn.textContent = '🧾 Generar ticket de compra';
  }
}

function prepararTurnoSorteo() {
  limpiarTicketTurno();
  const pareja = sorteo.parejas[sorteo.turno];
  document.getElementById("draw-turn-name").textContent = pareja.de;
  document.getElementById("draw-turn-num").textContent = String(sorteo.turno + 1).padStart(2, "0");
  showView("view-draw-turn");
}