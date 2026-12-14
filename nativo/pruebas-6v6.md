# Challenge en individuales 6 contra 6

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
