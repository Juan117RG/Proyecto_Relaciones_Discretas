const assert = require("node:assert/strict");
const { colorearGrafo, dijkstra, prim, kruskal } = require("../js/grafos.js");

const arista = (origen, destino, peso = 1) => ({ origen, destino, peso });
const sinDireccion = (lista) => lista.flatMap(([i, j, peso]) => [
  arista(i, j, peso), arista(j, i, peso),
]);

const triangulo = [arista(0, 1), arista(2, 1), arista(0, 2)];
const color = colorearGrafo(4, triangulo);
assert.equal(color.cantidad, 3);
for (const { origen, destino } of triangulo) {
  assert.notEqual(color.colores[origen], color.colores[destino]);
}
assert.match(colorearGrafo(1, [arista(0, 0)]).razon, /lazo/);

const dirigido = [arista(0, 1, 9), arista(0, 2, 2), arista(2, 1, 0)];
const camino = dijkstra(4, dirigido, 0);
assert.deepEqual(camino.distancias, [0, 2, 2, Infinity]);
assert.deepEqual(camino.aristas, [dirigido[2], dirigido[1]]);
assert.deepEqual(dijkstra(4, dirigido, 1).distancias, [Infinity, 0, Infinity, Infinity]);
assert.match(dijkstra(2, [arista(0, 1, -1)], 0).razon, /no negativos/);
assert.match(dijkstra(2, [arista(0, 1, null)], 0).razon, /Completa/);

const ponderado = sinDireccion([
  [0, 1, 4], [0, 2, 2], [1, 2, 1], [1, 3, 5], [2, 3, 8], [2, 4, 10], [3, 4, 2],
]);
for (const arbolMinimo of [prim, kruskal]) {
  const arbol = arbolMinimo(5, ponderado, 0);
  assert.equal(arbol.peso, 10);
  assert.deepEqual(arbol.aristas.map(({ peso }) => peso).sort((a, b) => a - b), [1, 2, 2, 5]);
  assert.deepEqual(arbolMinimo(1, [], 0), { aristas: [], peso: 0 });
  assert.equal(arbolMinimo(2, sinDireccion([[0, 1, -3]]), 0).peso, -3);
  assert.match(arbolMinimo(3, sinDireccion([[0, 1, 1]]), 0).razon, /conexo/);
  assert.match(arbolMinimo(2, [arista(0, 1)], 0).razon, /inverso/);
  assert.match(arbolMinimo(2, [arista(0, 1), arista(1, 0, 2)], 0).razon, /mismo peso/);
  assert.match(arbolMinimo(2, sinDireccion([[0, 1, null]]), 0).razon, /Completa/);
  assert.equal(arbolMinimo(2, [...sinDireccion([[0, 1, 4]]), arista(0, 0, -9)], 0).peso, 4);
}
// Con pesos repetidos, Prim y Kruskal pueden elegir árboles distintos del mismo peso.
const empates = sinDireccion([[0, 1, 1], [0, 3, 2], [1, 2, 2], [2, 3, 1]]);
const claves = (arbol) => arbol.aristas.map(({ origen, destino }) => `${origen}${destino}`);
const arbolPrim = prim(4, empates, 0);
const arbolKruskal = kruskal(4, empates);
assert.equal(arbolPrim.peso, 4);
assert.equal(arbolKruskal.peso, 4);
assert.deepEqual(claves(arbolPrim), ["01", "12", "23"]);
assert.deepEqual(claves(arbolKruskal), ["01", "23", "03"]);
assert.notDeepEqual([...claves(arbolPrim)].sort(), [...claves(arbolKruskal)].sort());

// Con pesos distintos el árbol es único, pero el orden de selección sí cambia.
assert.deepEqual(claves(prim(5, ponderado, 0)), ["02", "12", "13", "34"]);
assert.deepEqual(claves(kruskal(5, ponderado)), ["12", "02", "34", "13"]);

console.log("Correcto: coloración, caminos mínimos, árboles de expansión y casos no aplicables.");
