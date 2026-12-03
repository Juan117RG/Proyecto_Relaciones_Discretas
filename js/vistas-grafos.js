const coloresGrafo = [
  "#19664e", "#295c99", "#9e373c", "#6e4696", "#a15a16",
  "#276978", "#626916", "#8e3c76", "#43596b", "#704838",
];
const elementoGrafo = (id) => document.getElementById(id);
let pesosGrafo = new Map();
const claveArista = (i, j) => `${i},${j}`;

function pesoArista(i, j) {
  const clave = claveArista(i, j);
  return pesosGrafo.has(clave) ? pesosGrafo.get(clave) : 1;
}

function aristasDelGrafo() {
  return M.flatMap((fila, origen) => fila.flatMap((valor, destino) =>
    valor ? [{ origen, destino, peso: pesoArista(origen, destino) }] : [],
  ));
}

const LIMITE_PESO = 1000000;

/** Convierte el texto de un campo en un entero válido; si no lo es, devuelve NaN. */
function normalizarPeso(texto) {
  const numero = Number(texto);
  return texto.trim() !== "" && Number.isInteger(numero) && Math.abs(numero) <= LIMITE_PESO
    ? numero
    : NaN;
}

/** Dibuja un campo numérico por cada arista presente en la matriz. */
function dibujarEditorPesos() {
  const aristas = aristasDelGrafo();
  elementoGrafo("weights-editor").innerHTML = aristas.length
    ? aristas.map(({ origen, destino, peso }) => {
        const nombre = `${etiquetaElemento(origen)} → ${etiquetaElemento(destino)}`;
        return `<label class="weight-field"><span>${nombre}</span>
          <input type="number" step="1" min="${-LIMITE_PESO}" max="${LIMITE_PESO}"
            value="${Number.isFinite(peso) ? peso : ""}" data-i="${origen}" data-j="${destino}"
            aria-label="Peso de la arista ${nombre}" /></label>`;
      }).join("")
    : '<p class="legend">No hay aristas. Marca celdas en la matriz para crearlas.</p>';
}

function actualizarControlesGrafo() {
  const selector = elementoGrafo("source");
  const fuente = Number(selector.value);
  selector.innerHTML = M.map((_, i) => `<option value="${i}">${etiquetaElemento(i)}</option>`).join("");
  selector.value = fuente < M.length ? fuente : 0;
  dibujarEditorPesos();
  mostrarAlgoritmos();
}

function grafoResultado(id, aristas, { colores, distancias, fuente, coloresAristas, dirigido = false, pesos = true } = {}) {
  const n = M.length;
  const centro = { x: 210, y: 133 };
  const vertices = M.map((_, i) => {
    const angulo = 2 * Math.PI * i / n - Math.PI / 2;
    return n === 1 ? centro : {
      x: centro.x + 148 * Math.cos(angulo),
      y: centro.y + 85 * Math.sin(angulo),
    };
  });
  const flecha = `flecha-${id}`;
  const lineas = aristas.map(({ origen, destino, peso }) => {
    const p = vertices[origen];
    const q = vertices[destino];
    const largo = Math.hypot(q.x - p.x, q.y - p.y);
    const dx = (q.x - p.x) / largo;
    const dy = (q.y - p.y) / largo;
    const color = coloresAristas?.get(claveArista(origen, destino));
    return `<line x1="${p.x + 18 * dx}" y1="${p.y + 18 * dy}"
        x2="${q.x - 19 * dx}" y2="${q.y - 19 * dy}"
        ${color ? `style="--edge-color: ${color}"` : ""}
        ${dirigido ? `marker-end="url(#${flecha})"` : ""}/>
      ${pesos ? `<text class="result-weight" x="${(p.x + q.x) / 2}" y="${(p.y + q.y) / 2}">${peso}</text>` : ""}`;
  });
  const nodos = vertices.map(({ x, y }, i) => {
    const estado = distancias ? estadoCamino(distancias[i], i, fuente) : "";
    return `<g>
      <circle cx="${x}" cy="${y}" r="17" fill="${coloresGrafo[colores?.[i] ?? 0]}" class="${estado}"/>
      <text class="result-node" x="${x}" y="${y}">${etiquetaElemento(i)}</text>
      ${distancias ? `<text class="result-distance" x="${x}" y="${y + 29}">${estado === "unreachable" ? "∞" : distancias[i]}</text>` : ""}
    </g>`;
  });
  return `<svg class="result-graph" viewBox="0 0 420 266" role="img" aria-label="Grafo del resultado de ${id}">
    <defs><marker id="${flecha}" viewBox="0 0 10 10" refX="9" refY="5"
      markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10Z"/></marker></defs>
    ${lineas.join("")}${nodos.join("")}
  </svg>`;
}

function tablaColores(resultado) {
  const filas = resultado.colores.map((color, i) => `<tr>
    <th scope="row">${etiquetaElemento(i)}</th>
    <td><span class="result-swatch" style="--swatch: ${coloresGrafo[color]}" aria-hidden="true"></span>Color ${color + 1}</td>
  </tr>`);
  return `<p class="result-summary"><strong>${resultado.cantidad}</strong> ${resultado.cantidad === 1 ? "color utilizado" : "colores utilizados"}</p>
    <table class="result-table" aria-label="Color por vértice"><thead><tr>
      <th scope="col">Vértice</th><th scope="col">Color asignado</th>
    </tr></thead><tbody>${filas.join("")}</tbody></table>`;
}

/** Asigna un color distinto a cada arista según el paso en que fue elegida. */
function coloresPorPaso(resultado) {
  const colores = new Map();
  (resultado.aristas ?? []).forEach(({ origen, destino }, paso) => {
    colores.set(claveArista(origen, destino), coloresGrafo[paso % coloresGrafo.length]);
  });
  return colores;
}

function tablaArbol(resultado, coloresAristas) {
  const filas = resultado.aristas.map(({ origen, destino, peso }, paso) => `<tr>
      <td class="result-number">${paso + 1}</td>
      <th scope="row"><span class="result-swatch edge-swatch" style="--swatch: ${coloresAristas.get(claveArista(origen, destino))}" aria-hidden="true"></span>
        ${etiquetaElemento(origen)} – ${etiquetaElemento(destino)}</th>
      <td class="result-number">${peso}</td>
    </tr>`);
  return `<p class="result-summary">Peso total <strong>${resultado.peso}</strong></p>
    <table class="result-table" aria-label="Aristas del árbol en orden de selección"><thead><tr>
      <th scope="col" class="result-number">Paso</th><th scope="col">Arista elegida</th><th scope="col" class="result-number">Peso</th>
    </tr></thead><tbody>${filas.join("") || '<tr><td colspan="3">Un solo vértice. No se necesitan aristas.</td></tr>'}</tbody></table>`;
}

/** Texto que compara los árboles de Prim y Kruskal. */
function comparacionArboles(arbolPrim, arbolKruskal) {
  if (arbolPrim.razon || arbolKruskal.razon) return "";
  const claves = (arbol) => arbol.aristas.map(({ origen, destino }) => claveArista(origen, destino));
  const prim = claves(arbolPrim);
  const kruskal = claves(arbolKruskal);
  const mismoArbol = prim.length === kruskal.length && prim.every((clave) => kruskal.includes(clave));
  if (!mismoArbol) {
    return `Prim y Kruskal obtuvieron árboles distintos con el mismo peso total (${arbolPrim.peso}). Hay aristas con pesos repetidos y cada algoritmo desempata a su manera: Prim elige la arista que llega al vértice con la letra menor y Kruskal respeta el orden de la lista de aristas.`;
  }
  const mismoOrden = prim.every((clave, i) => clave === kruskal[i]);
  return `Prim y Kruskal eligieron el mismo árbol (peso total ${arbolPrim.peso}), ${mismoOrden ? "incluso en el mismo orden" : "pero en distinto orden"}. Si todos los pesos son distintos el árbol de expansión mínima es único; con pesos repetidos pueden diferir.`;
}

function estadoCamino(distancia, destino, fuente) {
  if (destino === fuente) return "source-node";
  return Number.isFinite(distancia) ? "reachable" : "unreachable";
}

function tablaCaminos(resultado, fuente) {
  const filas = resultado.distancias.map((distancia, i) => {
    const estado = estadoCamino(distancia, i, fuente);
    let camino = estado === "source-node" ? "Punto de partida" : "Sin camino";
    if (estado === "reachable") {
      const vertices = [i];
      while (vertices[0] !== fuente) {
        vertices.unshift(resultado.anteriores[vertices[0]].origen);
      }
      camino = vertices.map(etiquetaElemento).join(" → ");
    }
    return `<tr class="${estado}">
      <th scope="row"><span class="result-swatch" aria-hidden="true"></span>${etiquetaElemento(i)}</th>
      <td>${camino}</td>
      <td class="result-number">${estado === "unreachable" ? "∞" : distancia}</td>
    </tr>`;
  });
  return `<p class="result-summary">Caminos más cortos desde <strong>${etiquetaElemento(fuente)}</strong></p>
    <table class="result-table" aria-label="Caminos y distancias"><thead><tr>
      <th scope="col">Destino</th><th scope="col">Camino</th><th scope="col" class="result-number">Distancia</th>
    </tr></thead>
    <tbody>${filas.join("")}</tbody></table>`;
}

function mostrarAlgoritmos() {
  const n = M.length;
  const aristas = aristasDelGrafo();
  const fuente = Number(elementoGrafo("source").value);
  const coloracion = colorearGrafo(n, aristas);
  const caminos = dijkstra(n, aristas, fuente);
  const arbolPrim = prim(n, aristas, fuente);
  const arbolKruskal = kruskal(n, aristas);
  const coloresPrim = coloresPorPaso(arbolPrim);
  const coloresKruskal = coloresPorPaso(arbolKruskal);
  const adyacencias = new Map();
  for (const a of aristas) {
    const i = Math.min(a.origen, a.destino);
    const j = Math.max(a.origen, a.destino);
    adyacencias.set(claveArista(i, j), { origen: i, destino: j });
  }
  function mostrar(id, resultado, render) {
    const cuerpo = elementoGrafo(`${id}-result`).querySelector(".result-body");
    cuerpo.innerHTML = resultado.razon
      ? `<p class="algorithm-unavailable"><strong>No se puede ejecutar.</strong> ${resultado.razon}</p>`
      : render();
  }
  mostrar("color", coloracion, () => tablaColores(coloracion)
    + grafoResultado("coloración", [...adyacencias.values()], { colores: coloracion.colores, pesos: false }));
  mostrar("dijkstra", caminos, () => tablaCaminos(caminos, fuente)
    + grafoResultado("Dijkstra", caminos.aristas, { dirigido: true, distancias: caminos.distancias, fuente }));
  mostrar("prim", arbolPrim, () => tablaArbol(arbolPrim, coloresPrim)
    + grafoResultado("Prim", arbolPrim.aristas, { coloresAristas: coloresPrim }));
  mostrar("kruskal", arbolKruskal, () => tablaArbol(arbolKruskal, coloresKruskal)
    + grafoResultado("Kruskal", arbolKruskal.aristas, { coloresAristas: coloresKruskal }));
  elementoGrafo("mst-compare").textContent = comparacionArboles(arbolPrim, arbolKruskal);
}

elementoGrafo("source").addEventListener("change", mostrarAlgoritmos);
/** Carga un grafo no dirigido y ponderado a partir de una lista [i, j, peso]. */
function cargarGrafoPonderado(n, lista) {
  const matriz = Array.from({ length: n }, () => Array(n).fill(0));
  const pesos = new Map();
  for (const [i, j, peso] of lista) {
    matriz[i][j] = matriz[j][i] = 1;
    pesos.set(claveArista(i, j), peso);
    pesos.set(claveArista(j, i), peso);
  }
  elementoGrafo("example").value = "";
  elementoGrafo("source").value = "0";
  cargarMatriz(matriz, pesos);
}

elementoGrafo("weighted-example").addEventListener("click", () => {
  cargarGrafoPonderado(5, [[0, 1, 4], [0, 2, 2], [1, 2, 1], [1, 3, 5], [2, 3, 8], [2, 4, 10], [3, 4, 2]]);
});

// Con pesos repetidos desde a: Prim elige a–b, b–c, c–d y Kruskal elige a–b, c–d, a–d.
elementoGrafo("tie-example").addEventListener("click", () => {
  cargarGrafoPonderado(4, [[0, 1, 1], [0, 3, 2], [1, 2, 2], [2, 3, 1]]);
});

// Al editar un peso se actualizan los algoritmos sin reconstruir el editor.
elementoGrafo("weights-editor").addEventListener("input", (e) => {
  const campo = e.target.closest("input[data-i]");
  if (!campo) return;
  const i = Number(campo.dataset.i);
  const j = Number(campo.dataset.j);
  const anterior = pesoArista(i, j);
  const nuevo = normalizarPeso(campo.value);
  pesosGrafo.set(claveArista(i, j), nuevo);
  // Si la arista inversa valía lo mismo, se mantiene el grafo no dirigido.
  if (M[j][i] && Object.is(pesoArista(j, i), anterior)) {
    pesosGrafo.set(claveArista(j, i), nuevo);
    const inversa = elementoGrafo("weights-editor").querySelector(`input[data-i="${j}"][data-j="${i}"]`);
    if (inversa) inversa.value = campo.value;
  }
  mostrarAlgoritmos();
  dibujarGrafo();
});
