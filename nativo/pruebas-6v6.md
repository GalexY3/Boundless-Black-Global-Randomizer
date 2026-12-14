# Challenge en individuales 6 contra 6

## Validación de la 1.7.29

Se comparó la versión 1.7.28 (83845ff) con la 1.7.29 usando el mismo simulador, los mismos siete rivales y 100.000 semillas nuevas del 3200000 al 3299999. Cada cruce se jugó en ambos sentidos, con 200.000 partidas por fila y versión, sin empates. [Datos por estilo](resultados-6v6-1.7.29.csv).

| Política rival | 1.7.28 | 1.7.29 |
|---|---:|---:|
| 0 Daño directo | 60,18 % | 71,09 % |
| 1 Presión y cambios | 52,81 % | 70,55 % |
| 2 Equilibrada | 58,12 % | 74,43 % |
| 3 Mejoras agresivas | 59,23 % | 74,10 % |
| 4 Predicción del regreso de una reserva | 62,27 % | 76,33 % |
| 5 Bajadas repetidas de Ataque | 94,14 % | 95,51 % |
| 6 Mejoras y remate con prioridad | 53,88 % | 71,33 % |
| Total | 62,95 % | 76,19 % |

Para repetir esta comparación compila test-six.c en cada revisión y ejecuta `local/six.exe 100000 3200000`. La prueba ARM cubre además las 306 combinaciones de tipo atacante y cobertura distinta después de un primer cambio defensivo, con efectividades simuladas y la rama de predicción activa.

Los cambios voluntarios de la IA contra presión bajaron de 171.546 a 90.687. Las decisiones de prioridad sin KO asegurado subieron de 6,37 a 8,89 por cada 100 turnos en el conjunto. El estilo 1 es el que menos margen tiene sobre el objetivo. Los porcentajes solo describen estas políticas y el modelo simplificado que se detalla abajo.

## Validación anterior

Comparación de 1.7.27 (1108da6) con 1.7.28. Se jugaron 50.000 parejas de equipos por estilo, dos veces cada una intercambiando equipos. Semillas 1700000 a 1749999, separadas de las de ajuste. Cada columna recoge 700.000 partidas sin empates al límite de 100 turnos. [Datos completos](resultados-6v6.csv).

| Política rival | 1.7.27 | 1.7.28 |
|---|---:|---:|
| 0 Daño directo | 53,44 % | 60,20 % |
| 1 Presión y cambios | 44,66 % | 52,77 % |
| 2 Equilibrada | 50,75 % | 58,05 % |
| 3 Mejoras agresivas | 49,33 % | 59,18 % |
| 4 Predicción del regreso de una reserva | 55,17 % | 62,10 % |
| 5 Bajadas repetidas de Ataque | 89,03 % | 94,09 % |
| 6 Mejoras y remate con prioridad | 43,93 % | 53,80 % |
| Total | 55,19 % | 62,88 % |

La política 5 es especialmente fácil de castigar porque dedica turnos a bajar el Ataque incluso cuando le convendría atacar. El promedio da el mismo peso a cada política. Sin la política 5 la IA pasa de 49,55 % a 57,68 %. Los resultados no estiman la probabilidad de ganar a un jugador humano.

## Método y límites

Desde la raíz, compilar y ejecutar en Windows con Zig en PATH.

~~~powershell
zig cc -O2 nativo/test-six.c -o local/six.exe
local/six.exe 50000 1700000
python nativo/test-challenge.py
~~~

El simulador compila las decisiones de challenge.c para el ordenador. Para comparar la versión anterior se usó el mismo adaptador SIX_TEST sobre la lógica de 1108da6. La prueba Python ejecuta por separado el binario Thumb integrado en los HTML mediante Unicorn.

Cada Pokémon sintético tiene 100 PS, un tipo entre 18, dos ataques de cobertura, prioridad y una mejora física o una bajada de Ataque. El simulador aproxima daño, velocidad, resistencias y cambios. Cada rival decide antes de consultar la acción de la IA. Los dos lados comparten tiradas por turno y equipo al invertir el cruce. Las puntuaciones iniciales son uniformes. No se simulan los scripts Expert, objetos, habilidades, críticos, PP, estados, tipos dobles ni efectos secundarios de la ROM. Las bajadas se reinician al salir. Los casos de velocidad reducida y Ataque especial se prueban aparte en ARM.

Los contadores de prioridad miden decisiones antes de resolver el turno. Nonlethal cuenta las que no aseguran el KO con daño mínimo contra el objetivo actual. Pasan de 10,40 a 6,39 por cada 100 turnos. Boosted_kos cuenta bajas causadas por rivales potenciados. No cuenta barridos completos.
