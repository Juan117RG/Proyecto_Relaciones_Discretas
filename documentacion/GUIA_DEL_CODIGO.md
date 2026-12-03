# Guía del código

## Separación de responsabilidades

`index.html` contiene etiquetas, campos y botones. Carga, en este orden, `analisis.js`, `grafos.js`,
`vistas-grafos.js` y `aplicacion.js`, porque cada archivo usa funciones del anterior.
Se utilizan scripts clásicos para poder abrir el proyecto como archivo local.

`css/estilos.css` define colores, tamaños, distribución, tarjetas, estados de foco,
reglas para pantallas pequeñas y estilos de impresión.

`js/analisis.js` no accede al documento HTML. Recibe una matriz y devuelve datos.
Esto permite comprobar el algoritmo desde consola sin abrir el navegador.

`js/grafos.js` contiene coloración voraz, Dijkstra, Prim y Kruskal sin tocar el
documento HTML. Prim y Kruskal devuelven las aristas en el orden en que las eligen.

`js/vistas-grafos.js` dibuja las tablas de resultados, el editor de pesos y la
comparación entre Prim y Kruskal.

`js/aplicacion.js` conecta la captura con el analizador y dibuja el grafo mediante
SVG, sin bibliotecas externas. Conserva las posiciones al editar celdas y vuelve a
distribuirlas al cargar una matriz nueva.

## Resultado de analizarRelacion(matriz)

| Clave   | Significado                                                                          |
| ------- | ------------------------------------------------------------------------------------ |
| `pairs` | Pares presentes, con etiquetas alfabéticas a, b, c, ....                             |
| `ok`    | Tres booleanos: simétrica, asimétrica, transitiva.                                   |
| `f`     | Primer contraejemplo de cada propiedad; `null` si cumple. Sus índices empiezan en 0. |
| `types` | Nombres de las clasificaciones que satisface.                                        |

Las claves breves mantienen la compatibilidad con la interfaz original. Los
comentarios en `analisis.js` explican cada condición matemática.

## Definiciones

- **Simétrica:** si existe (a,b), existe (b,a).
- **Asimétrica:** si existe (a,b), no existe (b,a).
- **Transitiva:** si existen (a,b) y (b,c), existe (a,c).

La diagonal de la matriz está bloqueada en 0, así que la relación nunca tiene lazos
y no se evalúa la reflexividad. `validarMatriz` rechaza cualquier matriz con un 1
en la diagonal. La relación vacía sobre un conjunto no vacío es simétrica,
asimétrica y transitiva por vacuidad.

## Clasificación

Sin lazos solo puede aparecer el **orden estricto**: parcial si es asimétrica y
transitiva, y total si además cada pareja de elementos distintos está relacionada.
Si no cumple, la pantalla lo indica sin asignar una clasificación incorrecta.

## Algoritmos de grafos

- **Coloración voraz:** recorre los vértices en orden y usa el menor color libre.
- **Dijkstra:** distancias desde el vértice inicial; exige pesos no negativos.
- **Prim:** crece desde el vértice inicial. Entre aristas de igual peso elige la que
  llega al vértice con la letra menor.
- **Kruskal:** ordena las aristas por peso y desempata por el orden de la lista.

Como los desempates son distintos, con pesos repetidos Prim y Kruskal pueden
devolver árboles distintos con el mismo peso total. Con pesos distintos el árbol
es único y solo cambia el orden de selección, que se muestra en la columna Paso.

## Flujo de interacción

1. Un evento cambia la matriz o la propiedad seleccionada.
2. Cuando cambia la matriz, se calcula un nuevo análisis. `actualizarInterfaz()`
   reutiliza ese resultado al reconstruir las vistas.
3. `dibujarGrafo()` dibuja una arista por cada 1 y un círculo por cada elemento.
   Al cambiar la matriz o un peso se recalculan también los algoritmos.
4. Las aristas del contraejemplo seleccionado se resaltan en naranja.
5. Al arrastrar un vértice solo cambian sus coordenadas, no la relación.

En `aplicacion.js`, `M` es la matriz, `selected` el índice de propiedad,
`points` las posiciones y `drag` el vértice que se está arrastrando.
En los recorridos, i y j representan fila/origen y columna/destino; k es el tercer
elemento utilizado para comprobar transitividad.

## Coste y comprobaciones

El análisis recorre ternas de elementos y tarda O(m³). La matriz y los pares
ocupan O(m²) espacio. Solo se conserva el primer fallo de cada propiedad para
mostrar una explicación breve.

Las pruebas contrastan el resultado con una segunda formulación declarativa de
las definiciones sobre todas las matrices sin lazos de hasta 4 x 4 y comprueban los
algoritmos de grafos. Para verificar la interfaz:
intenta pulsar la diagonal (no cambia), alterna una celda, cambia el tamaño, usa Aleatoria y Vaciar, carga cada ejemplo,
selecciona las propiedades y arrastra vértices.
