// =====================================
// CONFIGURACIÓN
// =====================================

const canvas = document.getElementById("miCanvas");
const ctx = canvas.getContext("2d");

let x = 100;
let y = 200;

let radio = 30;

let velocidadX = 4;
let velocidadY = 3;

// Estados:
// 0 = pelota
// 1 = gato
// 2 = pelota con estela
// 3 = explosión y juego

let estado = 0;

let transformacion = 0;
let objetivo = 0;

let estela = [];
let colorEstela = 0;

let pelotasPequenas = [];

const coloresJuego = [
    "#ef4444", // Rojo
    "#3b82f6", // Azul
    "#22c55e", // Verde
    "#eab308", // Amarillo
    "#a855f7"  // Morado
];

const nombresColores = [
    "ROJO",
    "AZUL",
    "VERDE",
    "AMARILLO",
    "MORADO"
];

let tiempoExplosion = 0;
let juegoActivo = false;
let puntos = 0;
let pelotaSeleccionada = null;
let juegoTerminado = false;

// Posiciones de los cinco frascos
const frascos = [
    { x: 90, color: coloresJuego[0], nombre: nombresColores[0] },
    { x: 245, color: coloresJuego[1], nombre: nombresColores[1] },
    { x: 400, color: coloresJuego[2], nombre: nombresColores[2] },
    { x: 555, color: coloresJuego[3], nombre: nombresColores[3] },
    { x: 710, color: coloresJuego[4], nombre: nombresColores[4] }
];

// =====================================
// CONVERTIR COORDENADAS DEL RATÓN
// =====================================

function obtenerPosicion(evento) {

    const rect = canvas.getBoundingClientRect();

    return {
        x: (evento.clientX - rect.left) *
            (canvas.width / rect.width),

        y: (evento.clientY - rect.top) *
            (canvas.height / rect.height)
    };
}

// =====================================
// DETECTAR CLICS Y ARRASTRAR PELOTITAS
// =====================================

canvas.addEventListener("pointerdown", function(evento) {

    const mouse = obtenerPosicion(evento);

    // Durante el juego, seleccionar una pelotita
    if (juegoActivo && !juegoTerminado) {

        for (let i = pelotasPequenas.length - 1; i >= 0; i--) {

            let p = pelotasPequenas[i];

            if (p.clasificada) {
                continue;
            }

            let dx = mouse.x - p.x;
            let dy = mouse.y - p.y;

            let distancia = Math.sqrt(dx * dx + dy * dy);

            if (distancia <= p.radio + 8) {

                pelotaSeleccionada = p;

                canvas.setPointerCapture(evento.pointerId);

                break;
            }
        }

        return;
    }

    // No permitir otros clics durante la explosión
    if (estado === 3) {
        return;
    }

    const dx = mouse.x - x;
    const dy = mouse.y - y;

    const distancia = Math.sqrt(dx * dx + dy * dy);

    // PRIMER CLIC: PELOTA A GATO
    if (estado === 0 && distancia <= radio + 10) {

        estado = 1;
        objetivo = 1;
    }

    // SEGUNDO CLIC: GATO A PELOTA CON ESTELA
    else if (estado === 1 && distancia <= 45) {

        estado = 2;
        objetivo = 0;
    }

    // TERCER CLIC: PELOTA A 30 PELOTITAS
    else if (estado === 2 && distancia <= radio + 10) {

        estado = 3;

        crearExplosion(x, y);
    }

});

// Mover la pelotita seleccionada
canvas.addEventListener("pointermove", function(evento) {

    if (pelotaSeleccionada === null) {
        return;
    }

    const mouse = obtenerPosicion(evento);

    pelotaSeleccionada.x = mouse.x;
    pelotaSeleccionada.y = mouse.y;

});

// Soltar la pelotita
canvas.addEventListener("pointerup", function() {

    if (pelotaSeleccionada === null) {
        return;
    }

    comprobarClasificacion(pelotaSeleccionada);

    pelotaSeleccionada = null;

});

// =====================================
// DIBUJAR PELOTA
// =====================================

function dibujarPelota() {

    ctx.beginPath();
    ctx.arc(x, y, radio, 0, Math.PI * 2);

    ctx.fillStyle = "#22d3ee";

    ctx.shadowBlur = 15;
    ctx.shadowColor = "#22d3ee";

    ctx.fill();

    ctx.shadowBlur = 0;
}

// =====================================
// DIBUJAR GATO
// =====================================

function dibujarGato() {

    ctx.save();
    ctx.translate(x, y);

    ctx.fillStyle = "#38bdf8";

    // Oreja izquierda
    ctx.beginPath();
    ctx.moveTo(-28, -18);
    ctx.lineTo(-25, -42);
    ctx.lineTo(-8, -28);
    ctx.closePath();
    ctx.fill();

    // Oreja derecha
    ctx.beginPath();
    ctx.moveTo(28, -18);
    ctx.lineTo(25, -42);
    ctx.lineTo(8, -28);
    ctx.closePath();
    ctx.fill();

    // Cabeza
    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, Math.PI * 2);
    ctx.fill();

    // Ojos
    ctx.fillStyle = "#020617";

    ctx.beginPath();
    ctx.arc(-11, -5, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(11, -5, 4, 0, Math.PI * 2);
    ctx.fill();

    // Nariz
    ctx.fillStyle = "#f472b6";

    ctx.beginPath();
    ctx.moveTo(-5, 5);
    ctx.lineTo(5, 5);
    ctx.lineTo(0, 11);
    ctx.closePath();
    ctx.fill();

    // Boca
    ctx.strokeStyle = "#020617";
    ctx.lineWidth = 2;

    ctx.beginPath();

    ctx.moveTo(0, 11);
    ctx.lineTo(0, 17);

    ctx.moveTo(0, 17);
    ctx.quadraticCurveTo(-8, 22, -12, 16);

    ctx.moveTo(0, 17);
    ctx.quadraticCurveTo(8, 22, 12, 16);

    ctx.stroke();

    // Bigotes
    ctx.beginPath();

    ctx.moveTo(-15, 10);
    ctx.lineTo(-32, 6);

    ctx.moveTo(-15, 15);
    ctx.lineTo(-32, 17);

    ctx.moveTo(15, 10);
    ctx.lineTo(32, 6);

    ctx.moveTo(15, 15);
    ctx.lineTo(32, 17);

    ctx.stroke();

    ctx.restore();
}

// =====================================
// CREAR ESTELA DE LA PELOTA
// =====================================

function crearEstela() {

    colorEstela = (colorEstela + 5) % 360;

    estela.push({

        x: x,
        y: y,

        alpha: 1,

        radio: Math.random() * 5 + 3,

        color: colorEstela
    });

    if (estela.length > 35) {
        estela.shift();
    }
}

// =====================================
// DIBUJAR ESTELA
// =====================================

function dibujarEstela() {

    for (let i = estela.length - 1; i >= 0; i--) {

        let p = estela[i];

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radio, 0, Math.PI * 2);

        ctx.fillStyle = `hsl(${p.color}, 100%, 60%)`;

        ctx.globalAlpha = p.alpha;

        ctx.shadowBlur = 15;
        ctx.shadowColor = `hsl(${p.color}, 100%, 60%)`;

        ctx.fill();

        p.alpha -= 0.025;

        if (p.alpha <= 0) {
            estela.splice(i, 1);
        }
    }

    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
}

// =====================================
// CREAR 30 PELOTITAS
// =====================================

function crearExplosion(posX, posY) {

    let cantidad = 30;

    for (let i = 0; i < cantidad; i++) {

        let angulo = (Math.PI * 2 / cantidad) * i;

        let velocidad = Math.random() * 5 + 3;

        pelotasPequenas.push({

            x: posX,
            y: posY,

            vx: Math.cos(angulo) * velocidad,
            vy: Math.sin(angulo) * velocidad,

            radio: 7,

            alpha: 1,

            color: coloresJuego[i % 5],

            estela: [],

            objetivoX: 0,
            objetivoY: 0,

            clasificada: false,
            moviendo: false
        });
    }
}

// =====================================
// ANIMAR EXPLOSIÓN
// =====================================

function animarExplosion() {

    tiempoExplosion++;

    for (let i = 0; i < pelotasPequenas.length; i++) {

        let p = pelotasPequenas[i];

        // Guardar posiciones anteriores
        p.estela.push({
            x: p.x,
            y: p.y
        });

        if (p.estela.length > 5) {
            p.estela.shift();
        }

        // Movimiento de explosión
        p.x += p.vx;
        p.y += p.vy;

        p.vx *= 0.99;
        p.vy *= 0.99;

        // Dibujar estela
        for (let j = 0; j < p.estela.length; j++) {

            ctx.beginPath();

            ctx.arc(
                p.estela[j].x,
                p.estela[j].y,
                p.radio * 0.5,
                0,
                Math.PI * 2
            );

            ctx.fillStyle = p.color;

            ctx.globalAlpha = (j + 1) / p.estela.length;

            ctx.fill();
        }

        // Dibujar pelotita
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radio, 0, Math.PI * 2);

        ctx.fillStyle = p.color;
        ctx.globalAlpha = 1;

        ctx.shadowBlur = 12;
        ctx.shadowColor = p.color;

        ctx.fill();
    }

    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;

    // Después de la explosión comienza el juego
    if (tiempoExplosion >= 90) {

        juegoActivo = true;

        prepararPelotitas();
    }
}

// =====================================
// ACOMODAR LAS PELOTITAS
// =====================================

function prepararPelotitas() {

    for (let i = 0; i < pelotasPequenas.length; i++) {

        let p = pelotasPequenas[i];

        // Se organizan en 6 columnas y 5 filas
        let columna = i % 6;
        let fila = Math.floor(i / 6);

        p.objetivoX = 90 + columna * 124;
        p.objetivoY = 115 + fila * 45;

        p.vx = 0;
        p.vy = 0;

        p.estela = [];
    }
}

// =====================================
// DIBUJAR FRASCOS
// =====================================

function dibujarFrascos() {

    for (let i = 0; i < frascos.length; i++) {

        let f = frascos[i];

        ctx.save();

        // Tapa del frasco
        ctx.fillStyle = "#94a3b8";
        ctx.fillRect(f.x - 35, 385, 70, 9);

        // Cuerpo del frasco
        ctx.beginPath();

        ctx.moveTo(f.x - 30, 394);
        ctx.lineTo(f.x - 42, 410);
        ctx.lineTo(f.x - 42, 510);
        ctx.quadraticCurveTo(f.x - 42, 520, f.x - 30, 520);

        ctx.lineTo(f.x + 30, 520);

        ctx.quadraticCurveTo(f.x + 42, 520, f.x + 42, 510);
        ctx.lineTo(f.x + 42, 410);
        ctx.lineTo(f.x + 30, 394);

        ctx.closePath();

        ctx.fillStyle = "rgba(255,255,255,0.08)";
        ctx.fill();

        ctx.strokeStyle = f.color;
        ctx.lineWidth = 3;
        ctx.stroke();

        // Color dentro del frasco
        ctx.fillStyle = f.color;
        ctx.globalAlpha = 0.25;

        ctx.fillRect(f.x - 36, 465, 72, 48);

        ctx.globalAlpha = 1;

        // Nombre del color
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 12px Arial";
        ctx.textAlign = "center";

        ctx.fillText(f.nombre, f.x, 540);

        ctx.restore();
    }
}

// =====================================
// DIBUJAR PELOTITAS DEL JUEGO
// =====================================

function dibujarPelotitasJuego() {

    for (let i = 0; i < pelotasPequenas.length; i++) {

        let p = pelotasPequenas[i];

        if (p.clasificada) {
            continue;
        }

        // Movimiento suave hacia su posición
        if (!pelotaSeleccionada || pelotaSeleccionada !== p) {

            p.x += (p.objetivoX - p.x) * 0.08;
            p.y += (p.objetivoY - p.y) * 0.08;
        }

        // Estela de la pelotita
        for (let j = 0; j < p.estela.length; j++) {

            ctx.beginPath();

            ctx.arc(
                p.estela[j].x,
                p.estela[j].y,
                3,
                0,
                Math.PI * 2
            );

            ctx.fillStyle = p.color;
            ctx.globalAlpha = (j + 1) / p.estela.length;

            ctx.fill();
        }

        // Pelotita
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radio, 0, Math.PI * 2);

        ctx.fillStyle = p.color;

        ctx.globalAlpha = 1;
        ctx.shadowBlur = 12;
        ctx.shadowColor = p.color;

        ctx.fill();

        ctx.shadowBlur = 0;
    }

    ctx.globalAlpha = 1;
}

// =====================================
// COMPROBAR CLASIFICACIÓN
// =====================================

function comprobarClasificacion(p) {

    // Comprobar si la soltó dentro de un frasco
    for (let i = 0; i < frascos.length; i++) {

        let f = frascos[i];

        let dentroX = p.x >= f.x - 45 && p.x <= f.x + 45;
        let dentroY = p.y >= 390 && p.y <= 525;

        if (dentroX && dentroY) {

            // Color correcto
            if (p.color === f.color) {

                p.clasificada = true;

                puntos++;

                // Comprobar si terminó el juego
                if (puntos === 30) {
                    juegoTerminado = true;
                }

            } else {

                // Color incorrecto: vuelve a su posición
                p.x = p.objetivoX;
                p.y = p.objetivoY;
            }

            return;
        }
    }

    // Si no la soltó dentro de ningún frasco, regresa
    p.x = p.objetivoX;
    p.y = p.objetivoY;
}

// =====================================
// INTERFAZ DEL JUEGO
// =====================================

function dibujarInterfazJuego() {

    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";

    ctx.font = "bold 24px Arial";
    ctx.fillText("¡CLASIFICA LAS PELOTITAS!", 400, 38);

    ctx.font = "16px Arial";
    ctx.fillText(
        "Arrastra cada pelotita hasta el frasco de su color",
        400,
        65
    );

    ctx.font = "bold 18px Arial";
    ctx.fillText("Puntos: " + puntos + " / 30", 400, 88);

    if (juegoTerminado) {

        ctx.fillStyle = "rgba(2, 6, 23, 0.9)";
        ctx.fillRect(140, 180, 520, 150);

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 30px Arial";
        ctx.fillText("¡FELICIDADES!", 400, 235);

        ctx.font = "20px Arial";
        ctx.fillText("Clasificaste las 30 pelotitas", 400, 275);

        ctx.font = "16px Arial";
        ctx.fillText("Puntuación final: 30 / 30", 400, 305);
    }
}

// =====================================
// ANIMACIÓN PRINCIPAL
// =====================================

function animar() {

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Estados iniciales: pelota, gato y pelota con estela
    if (estado !== 3) {

        x += velocidadX;
        y += velocidadY;

        // Rebote horizontal
        if (x + radio >= canvas.width || x - radio <= 0) {
            velocidadX *= -1;
        }

        // Rebote vertical
        if (y + radio >= canvas.height || y - radio <= 0) {
            velocidadY *= -1;
        }

        // Mantener dentro del Canvas
        x = Math.max(radio, Math.min(canvas.width - radio, x));
        y = Math.max(radio, Math.min(canvas.height - radio, y));

        // Transformación gradual
        if (transformacion < objetivo) {
            transformacion += 0.03;
        }

        if (transformacion > objetivo) {
            transformacion -= 0.03;
        }

        transformacion = Math.max(0, Math.min(1, transformacion));
    }

    // Crear estela solamente en estado 2
    if (estado === 2) {
        crearEstela();
    }

    // Dibujar estela
    dibujarEstela();

    // Dibujar pelota inicial
    if (estado === 0) {
        dibujarPelota();
    }

    // Dibujar transformación y gato
    if (estado === 1) {

        ctx.save();

        ctx.globalAlpha = transformacion;
        dibujarGato();

        ctx.restore();

        ctx.save();

        ctx.globalAlpha = 1 - transformacion;
        dibujarPelota();

        ctx.restore();
    }

    // Dibujar pelota con estela
    if (estado === 2) {
        dibujarPelota();
    }

    // Explosión y juego
    if (estado === 3) {

        if (!juegoActivo) {

            animarExplosion();

        } else {

            dibujarInterfazJuego();
            dibujarFrascos();
            dibujarPelotitasJuego();
        }
    }

    requestAnimationFrame(animar);
}

// =====================================
// INICIAR ANIMACIÓN
// =====================================

animar();