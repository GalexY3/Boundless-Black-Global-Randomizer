# Prueba de Reto en individuales con Showdown

Se disputaron 6.000 partidas en tres tandas de 2.000. Cada tanda usa las mismas 1.000 parejas de equipos, intercambiando lados, con las semillas del 51000 al 51999. Las tres tandas comparten escenarios y no son 6.000 observaciones independientes. [Datos completos](resultados-showdown-1.7.31.json).

| Versión | Puntuación inicial | Victorias | Derrotas | Empates | Porcentaje |
|---|---|---:|---:|---:|---:|
| 1.7.30 | Aproximada | 1.089 | 911 | 0 | 54,45 % |
| 1.7.31 | Aproximada | 1.095 | 905 | 0 | 54,75 % |
| 1.7.31 | Uniforme | 1.093 | 907 | 0 | 54,65 % |

La diferencia de seis victorias es pequeña. La versión nueva ganó ambos lados en 277 parejas, perdió ambos en 182 y repartió victorias en 541. No se alcanzó el límite de 120 turnos. El simulador registró 52 órdenes rechazadas en 104.178 decisiones y delegó esas elecciones en la acción predeterminada del motor.

## Alcance

Se usan equipos de Random Battle de novena generación con sus niveles y sets, en individuales de seis, con orden de salida fijo, sin teracristalizar. El motor de [Pokémon Showdown](https://github.com/pkmn/ps) resuelve velocidad, tipos combinados, precisión, PP, daño, críticos, habilidades, objetos, estados, clima, terreno, trampas, relevos, inmunidades y demás efectos. Solo se usa el generador de equipos de Random Battle, no el formato para validar los equipos. Se elige Custom Game para controlar ambos lados.

En la tanda principal se observaron 560 especies, 348 movimientos distintos en los sets, 202 habilidades y 59 objetos. Hubo 14.230 apariciones de Pokémon de dos tipos sobre 24.000 plazas contando las dos orientaciones. Se registraron 2.316 críticos, 1.567 fallos y aplicaciones de quemadura (710), parálisis (737), veneno (449), tóxico (389), sueño (354) y congelación (81). Los contadores de mensajes de habilidades y objetos no equivalen a activaciones únicas.

El código C de Reto se compila a WebAssembly. El adaptador sustituye las funciones del motor de DS. Estima el daño para elegir acciones, con estadísticas públicas aproximadas del rival, movimientos observados y algunas habilidades reveladas. La velocidad se aproxima sin todos los modificadores. La opción expert aproxima la puntuación inicial de estados y flat parte de puntuaciones iguales. Ninguna ejecuta los scripts Expert originales. No se reproducen los ajustes exclusivos de Boundless ni las semillas de una ROM particular. El rival mixto se adaptó al nuevo motor y escoge antes de conocer la decisión de Reto. Alterna presión, daño, lectura de cambios, prioridad, mejoras, estados y juego equilibrado.

La IA trata un relevo con el Pokémon anterior vivo como una posible amenaza. También puede ser un relevo provocado por un movimiento. Puede ser una falsa alarma. La prueba ARM cubre la diferencia entre esa situación y la entrada tras un debilitamiento.

Como control, el simulador simplificado ya corregido dio 7.629 victorias de 10.000 ante su rival mixto con la 1.7.31, usando 5.000 semillas desde 51000. Equipos, rival y motor difieren, por lo que la brecha no puede atribuirse a una sola mecánica.

## Reproducción desde la raíz en PowerShell

Node 22.17.1, Zig en PATH y directorio local excluido de Git. Las dependencias se usan únicamente en las pruebas.

~~~powershell
npm install --prefix local/real6 --ignore-scripts --no-audit --no-fund @pkmn/sim@0.11.3 @pkmn/randoms@0.11.3
zig cc -target wasm32-freestanding -O2 -fno-sanitize=all -g -nostdlib '-Wl,--no-entry' '-Wl,--export-dynamic' '-Wl,--export-memory' -mbulk-memory nativo/test-showdown.c -o local/real6/challenge.wasm
node nativo/test-showdown.cjs 51000 1000
node nativo/test-showdown.cjs 51000 1000 flat
~~~

El script valida primero un KO conocido. Escribe dos registros de ejemplo en local/real6 y emite los totales en JSON. Para la referencia 1.7.30 se compiló challenge.c de dedf35d con la misma interfaz de prueba SHOWDOWN_TEST para las funciones y las etapas de estadísticas. Se sustituyó el contador de lecturas de entrada por cero, ya que el campo pivot aún no existía.
