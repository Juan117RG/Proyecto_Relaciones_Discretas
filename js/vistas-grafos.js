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

function grafoResultado(id, aristas, { colores, distancias, dirigido = false, pesos = true } = {}) {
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
    return `<line x1="${p.x + 18 * dx}" y1="${p.y + 18 * dy}"
        x2="${q.x - 19 * dx}" y2="${q.y - 19 * dy}" ${dirigido ? `marker-end="url(#${flecha})"` : ""}/>
      ${pesos ? `<text class="result-weight" x="${(p.x + q.x) / 2}" y="${(p.y + q.y) / 2}">${peso}</text>` : ""}`;
  });
  const nodos = vertices.map(({ x, y }, i) => {
    const tieneDistancia = distancias && Number.isFinite(distancias[i]);
    return `<g>
      <circle cx="${x}" cy="${y}" r="17" fill="${coloresGrafo[colores?.[i] ?? 0]}" ${distancias && !tieneDistancia ? 'class="unreachable"' : ""}/>
      <text class="result-node" x="${x}" y="${y}">${etiquetaElemento(i)}</text>
      ${distancias ? `<text class="result-distance" x="${x}" y="${y + 29}">${tieneDistancia ? distancias[i] : "∞"}</text>` : ""}
    </g>`;
  });
  return `<svg class="result-graph" viewBox="0 0 420 266" role="img" aria-label="Grafo del resultado de ${id}">
    <defs><marker id="${flecha}" viewBox="0 0 10 10" refX="9" refY="5"
      markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10Z"/></marker></defs>
    ${lineas.join("")}${nodos.join("")}
  </svg>`;
}

function resumenArbol(resultado) {
  const lista = resultado.aristas.map(({ origen, destino, peso }) =>
    `${etiquetaElemento(origen)}–${etiquetaElemento(destino)} (${peso})`);
  return `<p>Peso total <strong>${resultado.peso}</strong> · ${lista.length} aristas</p>
    ${lista.length ? `<p class="legend">${lista.join(", ")}</p>` : ""}`;
}

function resumenCaminos(resultado, fuente) {
  const filas = resultado.distancias.map((distancia, i) => {
    let camino = "Sin camino";
    if (Number.isFinite(distancia)) {
      const vertices = [i];
      while (vertices[0] !== fuente) {
        vertices.unshift(resultado.anteriores[vertices[0]].origen);
      }
      camino = vertices.map(etiquetaElemento).join(" → ");
    }
    return `<tr><th scope="row">${etiquetaElemento(i)}</th><td>${Number.isFinite(distancia) ? distancia : "∞"}</td><td>${camino}</td></tr>`;
  });
  return `<table class="path-table"><thead><tr><th scope="col">Destino</th><th scope="col">Distancia</th><th scope="col">Camino</th></tr></thead>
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
  mostrar("color", coloracion, () => grafoResultado("coloración", [...adyacencias.values()], { colores: coloracion.colores, pesos: false })
    + `<p><strong>${coloracion.cantidad}</strong> ${coloracion.cantidad === 1 ? "color utilizado" : "colores utilizados"}</p>
    <p class="legend">${coloracion.colores.map((color, i) => `${etiquetaElemento(i)}: color ${color + 1}`).join(" · ")}</p>`);
  mostrar("dijkstra", caminos, () => grafoResultado("Dijkstra", caminos.aristas, { dirigido: true, distancias: caminos.distancias })
    + resumenCaminos(caminos, fuente));
  mostrar("prim", arbolPrim, () => grafoResultado("Prim", arbolPrim.aristas) + resumenArbol(arbolPrim));
  mostrar("kruskal", arbolKruskal, () => grafoResultado("Kruskal", arbolKruskal.aristas) + resumenArbol(arbolKruskal));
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
