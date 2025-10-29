
// --- 1) Referencias del DOM ---
var pantLogin       = document.getElementById("pantalla-login");
var pantBienvenida  = document.getElementById("pantalla-bienvenida");
var pantJuego       = document.getElementById("pantalla-juego");
var pantResultados  = document.getElementById("pantalla-resultados");

// Login
var formLogin   = document.getElementById("formulario-login");
var inpUser     = document.getElementById("usuario");
var inpPass     = document.getElementById("contrasena");
var msgLogin    = document.getElementById("mensaje-login");

// Bienvenida
var botonesNivel  = document.querySelectorAll(".nivel");
var btnVolver     = document.getElementById("boton-volver-login");
var btnComenzar   = document.getElementById("boton-comenzar");

// Juego (HUD + zona)
var elTiempo      = document.getElementById("tiempo-restante");
var laPuntuacion  = document.getElementById("puntuacion");
var elNivelActual = document.getElementById("nivel-actual");
var zonaJuego     = document.querySelector(".zona-juego");
var btnSalir      = document.getElementById("boton-salir");
var btnPausa      = document.getElementById("boton-pausa");

// Resultados
var tituloResultado = document.getElementById("titulo-resultado");
var resPuntuacion   = document.getElementById("resultado-puntuacion");
var resNivel        = document.getElementById("resultado-nivel");
var resMeta         = document.getElementById("resultado-meta");
var btnReintentar   = document.getElementById("boton-reintentar");
var btnIrLogin      = document.getElementById("boton-ir-login");

// --- 2) Estado ---
var usuarioActual = null;
var estado = {
  nivel: null,
  tiempo: 30,
  puntos: 0,
  meta: "-",
  enCurso: false,
  pausado: false,
  temporizadorId: null,
  spawnId: null,
  config: null
};

// --- 3) Utilidades de pantallas ---
function mostrarPantalla(id) {
  pantLogin.classList.remove("activa");
  pantBienvenida.classList.remove("activa");
  pantJuego.classList.remove("activa");
  pantResultados.classList.remove("activa");

  if (id === "login") {
    pantLogin.classList.add("activa");
  } 
  else if (id === "bienvenida") {
    pantBienvenida.classList.add("activa");
  } 
  else if (id === "juego") {
    pantJuego.classList.add("activa");
  } 
  else if (id === "resultados") {
    pantResultados.classList.add("activa");
  }
}

function limpiarLogin() {
  inpUser.value = "";
  inpPass.value = "";
  msgLogin.textContent = "";
  msgLogin.classList.add("oculto");
  usuarioActual = null;
}

function resetMensajesLogin() {
  msgLogin.textContent = "";
  msgLogin.classList.add("oculto");
}

// --- 4) Validación RegExp ---
formLogin.addEventListener("submit", function (e) {
  e.preventDefault();

  // Guardamos los valores del formulario
  var u = inpUser.value;
  var p = inpPass.value;

  // Eliminamos posibles espacios en blanco
  if (u) { 
    u = u.replace(/^\s+|\s+$/g, ""); 
  }

  // Usuario: solo minúsculas, 3 a 16 caracteres
  var patronUser = /^[a-z]{3,16}$/;
  // Contraseña: 4 dígitos + 1 mayúscula + 3 minúsculas (ej. 1234Abcd)
  var patronPass = /^\d{4}[A-Z][a-z]{3}$/;

  // Validaciones
  if (u === "" || p === "") {
    alert("Error: Debes introducir usuario y contraseña.");
    return;
  }

  if (!patronUser.test(u)) {
    alert("Error: El usuario debe tener entre 3 y 16 letras minúsculas, sin espacios.");
    return;
  }

  if (!patronPass.test(p)) {
    alert("Error: La contraseña debe tener 4 dígitos + 1 mayúscula + 3 minúsculas.\nEjemplo: 1234Abcd");
    return;
  }

  // Si pasa las comprobaciones mostramos el mensaje de éxito
  alert("Login correcto. ¡Bienvenido, " + u + "!");
  usuarioActual = u;
  mostrarPantalla("bienvenida");
});


// --- 5) Bienvenida: selección de nivel y botones ---
function marcarNivel(btn) {
  var i;
  for (i = 0; i < botonesNivel.length; i++) {
    botonesNivel[i].classList.remove("activo");
  }
  btn.classList.add("activo");
}

var i;
for (i = 0; i < botonesNivel.length; i++) {
  botonesNivel[i].addEventListener("click", function () {
    var nivel = this.getAttribute("data-nivel");
    if (nivel) {
      estado.nivel = nivel;
      marcarNivel(this);
    }
  });
}

btnVolver.addEventListener("click", function () {
  // Volver al login
  estado.nivel = null;
  limpiarLogin();
  mostrarPantalla("login");
});

btnComenzar.addEventListener("click", function () {
  if (!estado.nivel) {
    alert("Selecciona tu nivel de dificultad.");
  } else {
    iniciarPartida();
  }
});

// --- 6) Configuración por nivel ---
function configurarNivel(nombreNivel) {
  var cfg = {
    duracionSegundos: 30,
    spawnCadaMs: 900,
    vidaObjetivoMs: 1200,
    puntosAcierto: 10,
    metaPuntos: 16,
    tamObjetivoPx: 46
  };

  if (nombreNivel === "facil") {
    cfg.spawnCadaMs = 1100;
    cfg.vidaObjetivoMs = 1400;
    cfg.puntosAcierto = 8;
    cfg.metaPuntos = 12; 
    cfg.tamObjetivoPx = 56;
  } else if (nombreNivel === "intermedio") {
    cfg.spawnCadaMs = 900;
    cfg.vidaObjetivoMs = 1200;
    cfg.puntosAcierto = 10;
    cfg.metaPuntos = 16; 
    cfg.tamObjetivoPx = 46;
  } else if (nombreNivel === "avanzado") {
    cfg.spawnCadaMs = 500;
    cfg.vidaObjetivoMs = 900;
    cfg.puntosAcierto = 12;
    cfg.metaPuntos = 30; 
    cfg.tamObjetivoPx = 36;
  }
  return cfg;
}

function nombreBonitoNivel(n) {
  if (n === "facil") return "Principiante";
  if (n === "intermedio") return "Intermedio";
  if (n === "avanzado") return "Avanzado";
  return "—";
}

// --- 7) Juego ---
function iniciarPartida() {
  estado.config = configurarNivel(estado.nivel);
  estado.tiempo = estado.config.duracionSegundos;
  estado.puntos = 0;
  estado.meta   = "-";
  estado.enCurso = true;
  estado.pausado = false;

  // HUD
  elTiempo.textContent = estado.tiempo;
  laPuntuacion.textContent = estado.puntos;
  elNivelActual.textContent = "Nivel " + nombreBonitoNivel(estado.nivel);

  // UI
  btnPausa.textContent = "Pausar";
  limpiarZonaDeJuego();

  // Pantalla
  mostrarPantalla("juego");

  // Arrancar mecánicas (simula el "load" de la interfaz de juego)
  iniciarTemporizador();
  iniciarSpawn();
}

function iniciarTemporizador() {
  detenerTemporizador();
  estado.temporizadorId = setInterval(function () {
    if (!estado.pausado) {
      estado.tiempo = estado.tiempo - 1;
      elTiempo.textContent = estado.tiempo;

      if (estado.tiempo <= 0) {
        finalizarPartida();
      }
    }
  }, 1000);
}

function detenerTemporizador() {
  if (estado.temporizadorId) {
    clearInterval(estado.temporizadorId);
    estado.temporizadorId = null;
  }
}

function iniciarSpawn() {
  detenerSpawn();
  estado.spawnId = setInterval(function () {
    if (!estado.pausado) {
      crearObjetivo();
    }
  }, estado.config.spawnCadaMs);
}

function detenerSpawn() {
  if (estado.spawnId) {
    clearInterval(estado.spawnId);
    estado.spawnId = null;
  }
}

function limpiarZonaDeJuego() {
  var restos = zonaJuego.querySelectorAll(".objetivo");
  var i;
  for (i = 0; i < restos.length; i++) {
    if (restos[i] && restos[i].parentNode) {
      restos[i].parentNode.removeChild(restos[i]);
    }
  }
}

function crearObjetivo() {
  var objetivo = document.createElement("button");
  objetivo.className = "objetivo";
  objetivo.setAttribute("type", "button");
  objetivo.setAttribute("aria-label", "Objetivo");

  // ——— tamaño según nivel ———
  var size = estado.config.tamObjetivoPx;
  objetivo.style.width  = size + "px";
  objetivo.style.height = size + "px";

  var w = zonaJuego.clientWidth;
  var h = zonaJuego.clientHeight;

  var x = Math.floor(Math.random() * (w - size));
  var y = Math.floor(Math.random() * (h - size));

  objetivo.style.left = x + "px";
  objetivo.style.top  = y + "px";

  // (1) CLICK -> suma puntos + efecto visual
  objetivo.addEventListener("click", function (ev) {
    ev.stopPropagation();
    if (estado.enCurso && !estado.pausado) {
      estado.puntos = estado.puntos + estado.config.puntosAcierto;
      laPuntuacion.textContent = estado.puntos;
      objetivo.className = "objetivo hit";
      setTimeout(function () { eliminarObjetivoSeguro(objetivo); }, 120);
    }
  });

  // (2) Hover visual
  objetivo.addEventListener("mouseover", function () {
    if (estado.enCurso && !estado.pausado) { objetivo.className = "objetivo hover"; }
  });
  objetivo.addEventListener("mouseout", function () {
    if (estado.enCurso && !estado.pausado) { objetivo.className = "objetivo"; }
  });

  zonaJuego.appendChild(objetivo);

  // (3) Desaparece por tiempo
  setTimeout(function () { eliminarObjetivoSeguro(objetivo); }, estado.config.vidaObjetivoMs);
}


function eliminarObjetivoSeguro(el) {
  if (el && el.parentNode) {
    el.parentNode.removeChild(el);
  }
}

// --- Controles juego ---
btnPausa.addEventListener("click", function () {
  if (!estado.enCurso) return;

  if (estado.pausado === false) {
    estado.pausado = true;
    btnPausa.textContent = "Reanudar";
  } else {
    estado.pausado = false;
    btnPausa.textContent = "Pausar";
  }
});

btnSalir.addEventListener("click", function () {
  if (estado.enCurso) {
    var confirma = confirm("¿Seguro que quieres salir de la partida?");
    if (!confirma) { return; }
  }
  cancelarJuegoEnCurso();
  mostrarPantalla("bienvenida");
});

/* === Listener para la zona de juego === */
zonaJuego.addEventListener("click", function (ev) {
  var t = ev.target;
  var esObjetivo = t && t.classList && t.classList.contains("objetivo");
  if (esObjetivo) return;

  if (!estado.enCurso || estado.pausado) return;

  // Flash rojo de cada fallo
  zonaJuego.classList.remove("fallo");
  void zonaJuego.offsetWidth; // Para reiniciar la animación
  zonaJuego.classList.add("fallo");
  setTimeout(function(){ zonaJuego.classList.remove("fallo"); }, 280);

  // Resta 1 punto (mínimo 0)
  if (estado.puntos > 0) {
    estado.puntos = estado.puntos - 1;
    if (estado.puntos < 0) { estado.puntos = 0; }
    laPuntuacion.textContent = estado.puntos;
  }
});

// (5) Espacio o “P” para pausar/reanudar 
document.addEventListener("keydown", function (ev) {
  var esJuegoVisible = pantJuego.classList.contains("activa");
  if (!esJuegoVisible || !estado.enCurso) { return; }

  var tecla = ev.key ? ev.key.toLowerCase() : "";
  if (tecla === " " || tecla === "p") {
    ev.preventDefault();
    if (estado.pausado) {
      estado.pausado = false;
      btnPausa.textContent = "Pausar";
    } else {
      estado.pausado = true;
      btnPausa.textContent = "Reanudar";
    }
  }
});

function cancelarJuegoEnCurso() {
  estado.enCurso = false;
  detenerTemporizador();
  detenerSpawn();
  limpiarZonaDeJuego();
}

function finalizarPartida() {
  cancelarJuegoEnCurso();

  // meta basada en el nivel
  var cumple = (estado.puntos >= estado.config.metaPuntos);
  if (cumple) {
    estado.meta = "Cumplida";
    tituloResultado.textContent = "¡Objetivo logrado!";
  } else {
    estado.meta = "No cumplida";
    tituloResultado.textContent = "¡Has Perdido!";
  }

  resPuntuacion.textContent = estado.puntos;
  resNivel.textContent = nombreBonitoNivel(estado.nivel);
  resMeta.textContent = estado.config.metaPuntos + " puntos"; 

  mostrarPantalla("resultados");
}

// --- 8) Resultados ---
btnReintentar.addEventListener("click", function () {
  if (!estado.nivel) {
    mostrarPantalla("bienvenida");
  } else {
    iniciarPartida();
  }
});

btnIrLogin.addEventListener("click", function () {
  estado.nivel = null;
  estado.puntos = 0;
  estado.meta = "-";
  limpiarLogin();
  mostrarPantalla("login");
});

// --- 9) Inicio ---
window.onload = function () {
  mostrarPantalla("login");
  resetMensajesLogin();
};
