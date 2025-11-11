document.addEventListener("DOMContentLoaded", () => {
    let numJugadores = 0;

    while (numJugadores < 2 || numJugadores > 4 || isNaN(numJugadores)) {
        numJugadores = parseInt(prompt("¿Cuántos jugadores van a jugar? (2 a 4)"));
        if (numJugadores < 2 || numJugadores > 4 || isNaN(numJugadores)) {
            alert("Por favor, ingresá un número válido entre 2 y 4.");
        }
    }

    const nombresJugadores = [];
    for (let i = 1; i <= numJugadores; i++) {
        const nombre = prompt(`Ingresá el nombre del Jugador ${i}:`);
        nombresJugadores.push(nombre || `Jugador ${i}`);
    }

    const cabecera = document.querySelectorAll("#puntajes thead th");
    for (let i = 1; i <= numJugadores; i++) {
        cabecera[i].textContent = nombresJugadores[i - 1];
    }

    const emojisDados = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];
    let dados = [1, 1, 1, 1, 1];
    let dadosGuardados = [false, false, false, false, false];
    let turno = 0;
    let tiradasRestantes = 3;

    const contenedorDados = document.getElementById("contenedor-dados");
    const btnTirar = document.getElementById("tirar");
    const btnGuardar = document.getElementById("guardar");
    const btnNueva = document.getElementById("nueva");
    const btnFinalizar = document.getElementById("finalizar");
    const tabla = document.getElementById("puntajes").getElementsByTagName("tbody")[0];

    // === Mostrar dados ===
    function mostrarDados() {
        contenedorDados.innerHTML = "";
        dados.forEach((valor, i) => {
            const dadoDiv = document.createElement("div");
            dadoDiv.textContent = emojisDados[valor - 1];
            dadoDiv.classList.add("dado");
            if (dadosGuardados[i]) dadoDiv.classList.add("seleccionado");
            dadoDiv.addEventListener("click", () => {
                dadosGuardados[i] = !dadosGuardados[i];
                mostrarDados();
            });
            contenedorDados.appendChild(dadoDiv);
        });
    }

    // === Tirar dados ===
    function tirarDados() {
        if (tiradasRestantes > 0) {
            for (let i = 0; i < 5; i++) {
                if (!dadosGuardados[i]) {
                    dados[i] = Math.floor(Math.random() * 6) + 1;
                }
            }
            mostrarDados();
            tiradasRestantes--;
        } else {
            alert("Ya usaste tus 3 tiradas este turno. Guardá tu jugada para continuar.");
        }
    }

    // === Guardar jugada ===
    function guardarJugada() {
        const jugada = prompt("¿Dónde querés guardar la jugada?\n1, 2, 3, 4, 5, 6, Escalera, Full, Póker o Generala");
        if (!jugada) return;

        const filas = tabla.getElementsByTagName("tr");
        let filaSeleccionada = null;
        for (let fila of filas) {
            const nombreJugada = fila.cells[0].textContent.toLowerCase();
            if (nombreJugada === jugada.toLowerCase()) {
                filaSeleccionada = fila;
                break;
            }
        }

        if (!filaSeleccionada) {
            alert("Jugada no válida. Asegurate de escribirla bien.");
            return;
        }

        if (filaSeleccionada.cells[turno + 1].textContent !== "") {
            alert("Esa categoría ya tiene puntaje. No podés volver a usarla.");
            return;
        }

        const tipoJugada = detectarJugada(dados);
        const nombreJugadaNormalizado = jugada.toLowerCase();

        let puntaje = 0;
        let jugadaValida = false;

        if (["1", "2", "3", "4", "5", "6"].includes(nombreJugadaNormalizado)) {
            const numero = parseInt(nombreJugadaNormalizado);
            puntaje = dados.filter(d => d === numero).reduce((a, b) => a + b, 0);
            jugadaValida = true;
        } else {
            const tipoNormalizado = tipoJugada.toLowerCase();
            if (nombreJugadaNormalizado === tipoNormalizado) {
                jugadaValida = true;
                switch (tipoJugada) {
                    case "Escalera": puntaje = 25; break;
                    case "Full": puntaje = 35; break;
                    case "Póker": puntaje = 45; break;
                    case "Generala": puntaje = 50; break;
                }
            }
        }

        if (!jugadaValida) puntaje = 0;
        filaSeleccionada.cells[turno + 1].textContent = puntaje;

        turno = (turno + 1) % numJugadores;
        alert(`Turno de ${nombresJugadores[turno]} 🎲`);

        dadosGuardados = [false, false, false, false, false];
        tiradasRestantes = 3;
        tirarDados();
    }

    // === Nueva partida ===
    function nuevaPartida() {
        for (let fila of tabla.getElementsByTagName("tr")) {
            for (let i = 1; i <= numJugadores; i++) {
                fila.cells[i].textContent = "";
            }
        }
        turno = 0;
        dadosGuardados = [false, false, false, false, false];
        tiradasRestantes = 3;
        tirarDados();
    }

    // === Mostrar pantalla final con ganador y confeti ===
    function finalizarPartida() {
        const filas = tabla.getElementsByTagName("tr");
        const puntajes = nombresJugadores.map((nombre, j) => {
            let total = 0;
            for (let i = 0; i < filas.length; i++) {
                total += parseInt(filas[i].cells[j + 1].textContent) || 0;
            }
            return { nombre, total };
        });

        puntajes.sort((a, b) => b.total - a.total);
        const ganador = puntajes[0];

        // Mostrar pantalla de ganador
        const overlay = document.createElement("div");
        overlay.classList.add("ganador-overlay");
        overlay.innerHTML = `
            <div class="ganador-card">
                <h1>🏆 ¡Ganador!</h1>
                <h2>${ganador.nombre}</h2>
                <p>con ${ganador.total} puntos 🎲</p>
            </div>
        `;
        document.body.appendChild(overlay);
        lanzarConfeti();
    }

    // === Efecto confeti ===
    function lanzarConfeti() {
        for (let i = 0; i < 150; i++) {
            const confeti = document.createElement("div");
            confeti.classList.add("confeti");
            confeti.style.left = Math.random() * 100 + "vw";
            confeti.style.animationDelay = Math.random() * 2 + "s";
            document.body.appendChild(confeti);
            setTimeout(() => confeti.remove(), 4000);
        }
    }

    // === Eventos ===
    btnTirar.addEventListener("click", tirarDados);
    btnGuardar.addEventListener("click", guardarJugada);
    btnNueva.addEventListener("click", nuevaPartida);
    btnFinalizar.addEventListener("click", () => {
        if (confirm("¿Seguro que querés finalizar la partida?")) {
            finalizarPartida();
        }
    });

    mostrarDados();
});

// === Detección de jugadas ===
function detectarJugada(dados) {
    const conteo = {};
    dados.forEach(d => conteo[d] = (conteo[d] || 0) + 1);

    const valores = Object.values(conteo).sort((a, b) => b - a);
    if (valores[0] === 5) return "Generala";
    if (valores[0] === 4) return "Póker";
    if (valores[0] === 3 && valores[1] === 2) return "Full";

    const sorted = [...new Set(dados)].sort();
    const esc1 = JSON.stringify(sorted) === JSON.stringify([1, 2, 3, 4, 5]);
    const esc2 = JSON.stringify(sorted) === JSON.stringify([2, 3, 4, 5, 6]);
    if (esc1 || esc2) return "Escalera";

    return "Números";
}