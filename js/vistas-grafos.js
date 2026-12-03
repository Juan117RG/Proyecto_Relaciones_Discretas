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

function actualizarControlesGrafo() {
  const selector = elementoGrafo("source");
  const fuente = Number(selector.value);
  selector.innerHTML = M.map((_, i) => `<option value="${i}">${etiquetaElemento(i)}</option>`).join("");
  selector.value = fuente < M.length ? fuente : 0;
  const aristas = aristasDelGrafo();
  elementoGrafo("weights").innerHTML = aristas.length ? aristas.map(({ origen, destino, peso }) => `
    <label>${etiquetaElemento(origen)} → ${etiquetaElemento(destino)}
      <input type="number" min="-1000000" max="1000000" step="1" required
        data-edge="${claveArista(origen, destino)}" value="${peso ?? ""}">
    </label>`).join("") : "<p>Añade una arista en la matriz para editar su peso.</p>";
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

function tablaArbol(resultado, coloresAristas) {
  const filas = resultado.aristas.map(({ origen, destino, peso }) => `<tr>
      <th scope="row"><span class="result-swatch edge-swatch" style="--swatch: ${coloresAristas.get(claveArista(origen, destino))}" aria-hidden="true"></span>
        ${etiquetaElemento(origen)} – ${etiquetaElemento(destino)}</th>
      <td class="result-number">${peso}</td>
    </tr>`);
  return `<p class="result-summary">Peso total <strong>${resultado.peso}</strong></p>
    <table class="result-table" aria-label="Aristas del árbol"><thead><tr>
      <th scope="col">Arista elegida</th><th scope="col" class="result-number">Peso</th>
    </tr></thead><tbody>${filas.join("") || '<tr><td colspan="2">Un solo vértice. No se necesitan aristas.</td></tr>'}</tbody></table>`;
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
  const coloresAristas = new Map();
  for (const { origen, destino } of [...(arbolPrim.aristas ?? []), ...(arbolKruskal.aristas ?? [])]) {
    const clave = claveArista(origen, destino);
    if (!coloresAristas.has(clave)) {
      coloresAristas.set(clave, coloresGrafo[coloresAristas.size % coloresGrafo.length]);
    }
  }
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
  mostrar("prim", arbolPrim, () => tablaArbol(arbolPrim, coloresAristas)
    + grafoResultado("Prim", arbolPrim.aristas, { coloresAristas }));
  mostrar("kruskal", arbolKruskal, () => tablaArbol(arbolKruskal, coloresAristas)
    + grafoResultado("Kruskal", arbolKruskal.aristas, { coloresAristas }));
}

elementoGrafo("source").addEventListener("change", mostrarAlgoritmos);
elementoGrafo("weights").addEventListener("input", ({ target }) => {
  if (!target.dataset.edge) return;
  pesosGrafo.set(target.dataset.edge, target.validity.valid ? target.valueAsNumber : null);
  dibujarGrafo();
  mostrarAlgoritmos();
});
elementoGrafo("weighted-example").addEventListener("click", () => {
  const matriz = Array.from({ length: 5 }, () => Array(5).fill(0));
  const pesos = new Map();
  for (const [i, j, peso] of [[0, 1, 4], [0, 2, 2], [1, 2, 1], [1, 3, 5], [2, 3, 8], [2, 4, 10], [3, 4, 2]]) {
    matriz[i][j] = matriz[j][i] = 1;
    pesos.set(claveArista(i, j), peso);
    pesos.set(claveArista(j, i), peso);
  }
  elementoGrafo("example").value = "";
  elementoGrafo("source").value = "0";
  cargarMatriz(matriz, pesos);
});
