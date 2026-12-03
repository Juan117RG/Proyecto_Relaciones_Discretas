# Ejemplos para probar la aplicación

Selecciona tamaño 3 y pulsa **Vaciar** antes de capturar cada matriz.
Las filas y columnas representan a, b y c, en ese orden. La diagonal está
bloqueada en 0, por lo que no hay lazos ni se evalúa la reflexividad.

| Ejemplo | Simétrica | Asimétrica | Transitiva |
| --- | --- | --- | --- |
| Orden estricto | No | Sí | Sí |
| Cadena incompleta | No | Sí | No |
| Flechas recíprocas | Sí | No | No |
| Mezcla | No | No | No |
| Relación vacía | Sí | Sí | Sí |

## 1. Orden estricto

```text
    a b c
a   0 1 1
b   0 0 1
c   0 0 0
```

R={(a,b),(a,c),(b,c)}. Es asimétrica porque no tiene inversos.
Es transitiva porque la cadena a -> b -> c tiene el enlace directo a -> c.
Se clasifica como orden estricto total.

## 2. Cadena incompleta

```text
    a b c
a   0 1 0
b   0 0 1
c   0 0 0
```

Esta es la matriz inicial y la que carga **Cadena sin cierre transitivo** en
el menú de ejemplos. R={(a,b),(b,c)}. No es transitiva: falta (a,c).
Cambia la celda de fila a y columna c a 1 y comprueba que la transitividad
cambia a Sí, como en el ejemplo 1.

## 3. Flechas recíprocas

```text
    a b c
a   0 1 0
b   1 0 0
c   0 0 0
```

R={(a,b),(b,a)}. Es simétrica. No es transitiva: la cadena a -> b -> a exige
(a,a), que falta y no se puede agregar porque la diagonal está bloqueada.

## 4. Mezcla: no simétrica y tampoco asimétrica

```text
    a b c
a   0 1 0
b   1 0 1
c   0 0 0
```

R={(a,b),(b,a),(b,c)}. No es simétrica porque falta (c,b). Tampoco es
asimétrica porque existen (a,b) y (b,a). Esto demuestra que asimétrica
no significa simplemente «no simétrica».

## 5. Relación vacía

Pulsa **Vaciar**. Es simétrica, asimétrica y transitiva por vacuidad: no hay
pares que contradigan esas condiciones.

## Algoritmos de grafos

### Ejemplo ponderado (pesos distintos)

Pulsa **Cargar ejemplo ponderado**. Desde a, Dijkstra da las distancias
a=0, b=3, c=2, d=8, e=10. Prim y Kruskal dan peso total 10 y las mismas
aristas {b–c, a–c, d–e, b–d}, pero en distinto orden:

| Paso | Prim (desde a) | Kruskal |
| --- | --- | --- |
| 1 | a–c (2) | b–c (1) |
| 2 | b–c (1) | a–c (2) |
| 3 | b–d (5) | d–e (2) |
| 4 | d–e (2) | b–d (5) |

### Ejemplo con empates (árboles distintos)

Pulsa **Cargar ejemplo con empates**: a–b=1, a–d=2, b–c=2, c–d=1. Los dos
árboles pesan 4, pero Prim elige a–b, b–c, c–d y Kruskal elige a–b, c–d, a–d.
La pantalla lo indica debajo de los resultados.

### Casos sin resultado

- Sin aristas: Dijkstra solo muestra el vértice inicial; Prim y Kruskal indican
  que el grafo no es conexo.
- Una sola flecha a -> b: Prim y Kruskal piden el sentido inverso.
- Un peso negativo: Dijkstra se niega a ejecutarse.
