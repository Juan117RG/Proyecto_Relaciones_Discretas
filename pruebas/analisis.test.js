/** Pruebas independientes de la interfaz. Ejecutar: node pruebas/analisis.test.js */
const assert = require("node:assert/strict");
const { analizarRelacion, etiquetaElemento } = require("../js/analisis.js");

// Casos con resultados conocidos: simétrica, asimétrica y transitiva, en ese orden.
const casos = [
  { nombre: "Vacía sobre un elemento", matriz: [[0]], esperado: [true, true, true] },
  { nombre: "Una flecha", matriz: [[0, 1], [0, 0]], esperado: [false, true, true] },
  { nombre: "Ciclo de dos elementos", matriz: [[0, 1], [1, 0]], esperado: [true, false, false] },
  {
    nombre: "Cadena sin cierre",
    matriz: [[0, 1, 0], [0, 0, 1], [0, 0, 0]],
    esperado: [false, true, false],
  },
  {
    nombre: "Orden estricto",
    matriz: [[0, 1, 1], [0, 0, 1], [0, 0, 0]],
    esperado: [false, true, true],
  },
  {
    nombre: "Mezcla",
    matriz: [[0, 1, 0], [1, 0, 1], [0, 0, 0]],
    esperado: [false, false, false],
  },
];
for (const caso of casos) {
  assert.deepEqual(analizarRelacion(caso.matriz).ok, caso.esperado, caso.nombre);
}

// Clasificación y pares, incluida la diferencia entre índices y etiquetas.
assert.deepEqual(analizarRelacion(casos[4].matriz).types, ["Orden estricto total"]);
assert.deepEqual(
  analizarRelacion([[0, 1, 0], [0, 0, 0], [0, 0, 0]]).types,
  ["Orden estricto parcial"],
);
assert.deepEqual(analizarRelacion(casos[3].matriz).types, []);
assert.deepEqual(analizarRelacion(casos[3].matriz).f[2], [0, 1, 2]);
assert.deepEqual(analizarRelacion(casos[5].matriz).pairs, [["a", "b"], ["b", "a"], ["b", "c"]]);
assert.deepEqual([0, 1, 25, 26].map(etiquetaElemento), ["a", "b", "z", "aa"]);

// No ser simétrica no implica ser asimétrica: ambas pueden fallar.
const mezcla = analizarRelacion(casos[5].matriz);
assert.equal(mezcla.ok[0], false);
assert.equal(mezcla.ok[1], false);

// Referencia declarativa para contrastar todas las matrices sin lazos de hasta 4 x 4.
function propiedadesDeReferencia(matriz) {
  const indices = matriz.map((_, indice) => indice);
  return [
    indices.every((a) => indices.every((b) => !matriz[a][b] || matriz[b][a] === 1)),
    indices.every((a) => indices.every((b) => !matriz[a][b] || matriz[b][a] === 0)),
    indices.every((a) =>
      indices.every((b) =>
        indices.every((c) => !matriz[a][b] || !matriz[b][c] || matriz[a][c] === 1),
      ),
    ),
  ];
}
let cantidad = 0;
for (let tamano = 1; tamano <= 4; tamano++) {
  const posiciones = [];
  for (let i = 0; i < tamano; i++) {
    for (let j = 0; j < tamano; j++) if (i !== j) posiciones.push([i, j]);
  }
  for (let mascara = 0; mascara < 2 ** posiciones.length; mascara++) {
    const matriz = Array.from({ length: tamano }, () => Array(tamano).fill(0));
    posiciones.forEach(([i, j], bit) => {
      matriz[i][j] = (mascara >> bit) & 1;
    });
    const resultado = analizarRelacion(matriz);
    assert.deepEqual(resultado.ok, propiedadesDeReferencia(matriz));
    // Cada contraejemplo debe demostrar realmente el incumplimiento indicado.
    resultado.f.forEach((fallo, propiedad) => {
      if (fallo === null) return;
      const [a, b, c] = fallo;
      const demuestraFallo = [
        () => matriz[a][b] === 1 && matriz[b][a] === 0,
        () => matriz[a][b] === 1 && matriz[b][a] === 1,
        () => matriz[a][b] === 1 && matriz[b][c] === 1 && matriz[a][c] === 0,
      ];
      assert.equal(demuestraFallo[propiedad](), true);
    });
    cantidad++;
  }
}

// Valida entradas incorrectas: vacías, no cuadradas, valores ajenos y lazos.
for (const matriz of [null, [], [[0, 0]], [[2]], [["1"]], [[0], null]]) {
  assert.throws(() => analizarRelacion(matriz));
}
assert.throws(() => analizarRelacion([[1]]), /diagonal/);
assert.throws(() => analizarRelacion([[0, 1], [0, 1]]), /diagonal/);
assert.throws(() => analizarRelacion(Array(1)), /Todas las filas/);
assert.throws(() => analizarRelacion([Array(1)]), /Los elementos/);
console.log(
  `Correcto: ${casos.length} casos conocidos, ${cantidad} matrices sin lazos y entradas inválidas.`,
);
