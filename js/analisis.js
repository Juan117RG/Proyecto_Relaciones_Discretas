/**
 * Analiza una relación binaria sin lazos sobre el conjunto A = {a, b, c, ...}.
 * La diagonal de la matriz siempre vale 0, por eso no se evalúa la reflexividad.
 * No depende del navegador: también puede ejecutarse desde Node.js.
 * Los índices internos comienzan en 0; los pares usan etiquetas alfabéticas.
 *
 * @param {number[][]} matriz Matriz cuadrada con 0 y 1 y diagonal en 0.
 * @returns {object} Pares, propiedades, contraejemplos y clasificaciones.
 */
function analizarRelacion(matriz) {
  validarMatriz(matriz);
  const tamano = matriz.length;
  const pares = [];

  // Orden fijo: simétrica, asimétrica y transitiva.
  // null significa que todavía no se encontró un contraejemplo.
  const fallos = [null, null, null];

  for (let origen = 0; origen < tamano; origen++) {
    for (let destino = 0; destino < tamano; destino++) {
      if (matriz[origen][destino] === 1) {
        pares.push([etiquetaElemento(origen), etiquetaElemento(destino)]);
      }

      // Simetría: si existe (a,b), también debe existir (b,a).
      if (
        matriz[origen][destino] === 1 &&
        matriz[destino][origen] === 0 &&
        fallos[0] === null
      ) {
        fallos[0] = [origen, destino];
      }

      // Asimetría: ningún par admite inverso.
      if (
        matriz[origen][destino] === 1 &&
        matriz[destino][origen] === 1 &&
        fallos[1] === null
      ) {
        fallos[1] = [origen, destino];
      }

      // Transitividad: cada cadena a -> b -> c exige el enlace a -> c.
      for (let final = 0; final < tamano; final++) {
        if (
          matriz[origen][destino] === 1 &&
          matriz[destino][final] === 1 &&
          matriz[origen][final] === 0 &&
          fallos[2] === null
        ) {
          fallos[2] = [origen, destino, final];
        }
      }
    }
  }

  const propiedades = fallos.map((fallo) => fallo === null);

  // Comparabilidad: cada pareja de elementos distintos tiene algún enlace.
  const comparable = matriz.every((fila, origen) =>
    fila.every(
      (valor, destino) =>
        origen === destino || valor === 1 || matriz[destino][origen] === 1,
    ),
  );

  // Sin lazos, la única clasificación posible es la de orden estricto.
  const [, asimetrica, transitiva] = propiedades;
  const tipos = [];
  if (asimetrica && transitiva) {
    tipos.push(comparable ? "Orden estricto total" : "Orden estricto parcial");
  }

  // Claves usadas por la interfaz:
  // f: fallos; ok: propiedades; types: tipos; pairs: pares.
  return {
    f: fallos,
    ok: propiedades,
    types: tipos,
    pairs: pares,
  };
}

/** Convierte un índice en a, b, ..., z, aa, ab, ... sin modificar la matriz binaria. */
function etiquetaElemento(indice) {
  let numero = indice + 1;
  let etiqueta = "";
  while (numero > 0) {
    numero--;
    etiqueta = String.fromCharCode(97 + (numero % 26)) + etiqueta;
    numero = Math.floor(numero / 26);
  }
  return etiqueta;
}

/** Rechaza matrices vacías, no cuadradas, con valores distintos de 0 y 1 o con lazos. */
function validarMatriz(matriz) {
  if (!Array.isArray(matriz) || matriz.length === 0) {
    throw new Error("La matriz debe ser un arreglo cuadrado no vacío.");
  }
  for (const fila of matriz) {
    if (!Array.isArray(fila) || fila.length !== matriz.length) {
      throw new Error(
        "Todas las filas deben tener el mismo tamaño que la matriz.",
      );
    }
    for (const valor of fila) {
      if (valor !== 0 && valor !== 1) {
        throw new Error("Los elementos deben ser los números 0 o 1.");
      }
    }
  }
  matriz.forEach((fila, indice) => {
    if (fila[indice] !== 0) {
      throw new Error("La diagonal debe ser 0: no se permiten lazos.");
    }
  });
}

// Exportación opcional para las pruebas de consola; no altera el uso en HTML.
if (typeof module !== "undefined" && module.exports) {
  module.exports = { analizarRelacion, validarMatriz, etiquetaElemento };
}
