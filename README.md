# Proyecto: relaciones binarias y grafos dirigidos

Aplicación interactiva en **HTML, CSS y JavaScript**, con código separado,
formateado y comentado en español. No necesita instalar bibliotecas para usarla.

Consulta los [ejemplos de prueba y resultados esperados](documentacion/EJEMPLOS_DE_PRUEBA.md)
y la [guía del código](documentacion/GUIA_DEL_CODIGO.md).

## Abrir la aplicación

1. Extrae todo el ZIP, conservando sus carpetas.
2. Abre `index.html` con Chrome, Edge o Firefox.
3. Selecciona un tamaño entre 1 y 10.
4. Haz clic en cada celda para cambiar entre 0 y 1, o pulsa **Aleatoria**.
   La diagonal está bloqueada en 0: no se permiten lazos.
5. Observa el grafo, los pares y las propiedades actualizadas al instante.
6. Selecciona una propiedad para consultar su explicación o contraejemplo.

Puedes arrastrar los vértices y cargar ejemplos.

El portapapeles puede estar restringido al abrir archivos locales; en ese caso,
selecciona el conjunto R y usa Ctrl+C. No se requiere conexión a Internet.

## Algoritmos de grafos

La sección **Algoritmos de grafos** muestra cuatro resultados para el grafo
original de la matriz. **Cargar ejemplo ponderado** y **Cargar ejemplo con empates**
permiten probarlos. El editor **Pesos de las aristas** cambia el peso de cada flecha.

- **Coloración voraz** procesa los vértices en orden alfabético. Cualquier
  arista crea un conflicto de color entre sus extremos.
- **Dijkstra** muestra las distancias y caminos desde el vértice inicial.
  Respeta la dirección, requiere pesos no negativos y usa ∞ para vértices inaccesibles.
- **Prim** y **Kruskal** muestran un árbol de expansión mínima, su peso total y el
  **orden en que eligieron cada arista**. Requieren un grafo conexo con pesos
  iguales en ambos sentidos de cada arista. Prim comienza en el vértice seleccionado.

Cada arista nueva tiene peso 1. Al apagar y volver a encender una celda, el peso
anterior se descarta. Si una arista y su inversa valen lo mismo, al editar una se
actualiza la otra.

### Por qué Prim y Kruskal no siempre coinciden

Si todos los pesos son distintos, el árbol de expansión mínima es único: ambos
algoritmos eligen las mismas aristas y solo cambia el orden. Con pesos repetidos
pueden obtener árboles distintos con el mismo peso total. Prim desempata eligiendo
la arista que llega al vértice con la letra menor; Kruskal respeta el orden de la
lista de aristas. El ejemplo con empates (a–b=1, a–d=2, b–c=2, c–d=1) muestra la
diferencia: Prim elige a–b, b–c, c–d y Kruskal elige a–b, c–d, a–d (peso 4 en ambos).

## Estructura

```text
Proyecto_Relaciones_Discretas/
├── index.html                     Estructura y controles de la pantalla
├── css/
│   └── estilos.css                Diseño, adaptación e impresión
├── js/
│   ├── analisis.js                Propiedades y clasificación matemática
│   ├── grafos.js                  Coloración, Dijkstra, Prim y Kruskal
│   ├── vistas-grafos.js           Tablas, editor de pesos y grafos de resultados
│   └── aplicacion.js              Eventos, matriz y grafo original
├── pruebas/
│   ├── analisis.test.js           Pruebas del analizador
│   └── grafos.test.js             Pruebas de los algoritmos de grafos
├── documentacion/
│   ├── EJEMPLOS_DE_PRUEBA.md      Casos de prueba y resultados esperados
│   └── GUIA_DEL_CODIGO.md         Explicación de archivos y algoritmos
├── evidencias/
│   └── interfaz.png               Captura de la interfaz
├── .editorconfig                  Convenciones de formato y codificación
└── README.md                      Instrucciones de uso
```

## Ejecutar las pruebas (opcional)

Si tienes Node.js instalado, abre una terminal dentro de la carpeta y ejecuta:

```console
node pruebas/analisis.test.js
node pruebas/grafos.test.js
```

Las pruebas revisan casos conocidos, las 4165 matrices sin lazos de tamaños 1 a 4,
el rechazo de entradas inválidas (incluida una diagonal con 1) y los desempates de
Prim y Kruskal. Node.js solo se necesita para estas
pruebas; la aplicación se ejecuta directamente en el navegador.

## Convenciones y límites

- El conjunto base es A = {a, b, c, ...}; la fila indica origen y la columna destino.
- El valor 1 representa un par presente y una flecha en el grafo.
- Las propiedades evaluadas son simétrica, asimétrica y transitiva. No se evalúa la
  reflexividad porque la diagonal está bloqueada en 0 (sin lazos).
- Sin lazos, la única clasificación posible es el orden estricto (parcial o total).
- La captura se limita a 10 elementos para conservar una visualización manejable.
- Los cambios viven en memoria: recargar la página restaura el ejemplo inicial.
- La captura de `evidencias/interfaz.png` corresponde a esta versión.

## Entrega escolar

La evidencia de ejecución y el reporte PDF son entregables externos al programa.
La consigna no exige incluir formularios para integrantes ni exportaciones dentro
de la interfaz. Esta carpeta contiene el proyecto web.
