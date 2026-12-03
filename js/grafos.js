// Las aristas se representan como { origen, destino, peso }.
const noAplicable = (razon) => ({ razon });
const nombreVertice = typeof module !== "undefined" && module.exports
  ? require("./analisis.js").etiquetaElemento
  : etiquetaElemento;

/** Coloración voraz. La dirección de una arista no elimina el conflicto. */
function colorearGrafo(n, aristas) {
  const vecinos = Array.from({ length: n }, () => new Set());
  for (const { origen, destino } of aristas) {
    if (origen === destino) {
      return noAplicable(`El lazo en ${nombreVertice(origen)} obliga al vértice a tener un color distinto de sí mismo.`);
    }
    vecinos[origen].add(destino);
    vecinos[destino].add(origen);
  }
  const colores = [];
  for (let v = 0; v < n; v++) {
    const usados = new Set([...vecinos[v]].map((vecino) => colores[vecino]));
    let color = 0;
    while (usados.has(color)) color++;
    colores.push(color);
  }
  return { colores, cantidad: Math.max(...colores) + 1 };
}

function dijkstra(n, aristas, fuente) {
  if (aristas.some(({ peso }) => !Number.isFinite(peso))) {
    return noAplicable("Completa los pesos con enteros entre −1 000 000 y 1 000 000.");
  }
  if (aristas.some(({ peso }) => peso < 0)) {
    return noAplicable("Dijkstra requiere que todos los pesos sean no negativos.");
  }
  const distancias = Array(n).fill(Infinity);
  const anteriores = Array(n).fill(null);
  const visitados = new Set();
  distancias[fuente] = 0;
  while (true) {
    let actual = -1;
    let menor = Infinity;
    for (let v = 0; v < n; v++) {
      if (!visitados.has(v) && distancias[v] < menor) {
        actual = v;
        menor = distancias[v];
      }
    }
    if (actual === -1) break;
    visitados.add(actual);
    for (const arista of aristas) {
      const { origen, destino, peso } = arista;
      if (origen === actual && menor + peso < distancias[destino]) {
        distancias[destino] = menor + peso;
        anteriores[destino] = arista;
      }
    }
  }
  return { distancias, anteriores, aristas: anteriores.filter(Boolean) };
}

/** Comprueba que los dos sentidos describan la misma arista sin dirección. */
function aristasNoDirigidas(aristas) {
  const porSentido = new Map(aristas.map((a) => [`${a.origen},${a.destino}`, a]));
  const unicas = [];
  for (const a of aristas) {
    if (a.origen === a.destino) continue;
    const inversa = porSentido.get(`${a.destino},${a.origen}`);
    const nombre = `${nombreVertice(a.origen)}–${nombreVertice(a.destino)}`;
    if (!inversa) {
      return noAplicable(`El grafo debe ser no dirigido. Falta el sentido inverso de ${nombre}.`);
    }
    if (!Number.isFinite(a.peso) || !Number.isFinite(inversa.peso)) {
      return noAplicable(`Completa los dos pesos de ${nombre} con enteros entre −1 000 000 y 1 000 000.`);
    }
    if (a.peso !== inversa.peso) {
      return noAplicable(`Los dos sentidos de ${nombre} deben tener el mismo peso.`);
    }
    if (a.origen < a.destino) unicas.push(a);
  }
  return { aristas: unicas };
}

function resultadoArbol(n, aristas) {
  if (aristas.length !== n - 1) {
    return noAplicable("El grafo no es conexo. No existe un árbol que abarque todos los vértices.");
  }
  return { aristas, peso: aristas.reduce((total, a) => total + a.peso, 0) };
}

/**
 * Prim crece desde el vértice inicial. Entre aristas de igual peso elige la que
 * llega al vértice nuevo con la letra menor. Kruskal desempata por la lista de
 * aristas, así que con pesos repetidos ambos pueden devolver árboles distintos
 * del mismo peso total. Las aristas se devuelven en el orden en que se eligen.
 */
function prim(n, aristas, fuente) {
  const entrada = aristasNoDirigidas(aristas);
  if (entrada.razon) return entrada;
  const visitados = new Set([fuente]);
  const arbol = [];
  while (visitados.size < n) {
    let mejor = null;
    let mejorNuevo = Infinity;
    for (const a of entrada.aristas) {
      if (visitados.has(a.origen) === visitados.has(a.destino)) continue;
      const nuevo = visitados.has(a.origen) ? a.destino : a.origen;
      if (mejor === null || a.peso < mejor.peso || (a.peso === mejor.peso && nuevo < mejorNuevo)) {
        mejor = a;
        mejorNuevo = nuevo;
      }
    }
    if (mejor === null) break;
    arbol.push(mejor);
    visitados.add(mejorNuevo);
  }
  return resultadoArbol(n, arbol);
}

function kruskal(n, aristas) {
  const entrada = aristasNoDirigidas(aristas);
  if (entrada.razon) return entrada;
  const padres = Array.from({ length: n }, (_, i) => i);
  function raiz(v) {
    while (v !== padres[v]) {
      padres[v] = padres[padres[v]];
      v = padres[v];
    }
    return v;
  }
  const arbol = [];
  for (const a of entrada.aristas.sort((a, b) => a.peso - b.peso)) {
    const u = raiz(a.origen);
    const v = raiz(a.destino);
    if (u === v) continue;
    padres[u] = v;
    arbol.push(a);
    if (arbol.length === n - 1) break;
  }
  return resultadoArbol(n, arbol);
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { colorearGrafo, dijkstra, prim, kruskal };
}
