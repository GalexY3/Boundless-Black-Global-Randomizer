# Prueba de Reto en individuales con Showdown

## 1.7.58

Rescate quedó congelado antes de abrir los dos bancos de reserva: misma política, código y pesos para ambos. El desarrollo incluyó 1.333 bifurcaciones en el mismo turno: quedarse/cambiar, antes de conocer el desenlace, contra la misma orden rival. La nueva capa solo puede reconsiderar un cambio voluntario propuesto y previamente vetado. No elimina protecciones, no cambia la lógica de relevo forzoso y no reduce los 16 pasos de memoria. En reserva recuperó 394 cambios frente al alumno anterior: 569 bajas nada más entrar, frente a 570.

| Política | Victorias / 23.040 | Diferencia de Rescate (Rescate − control, IC95 %) |
|---|---:|---:|
| Rescate | 13.639 (59,20 %) | — |
| 1.7.55 publicada | 13.611 (59,08 %) | +0,12 pp [−0,14; +0,38] |
| Alumno privado anterior | 13.645 (59,22 %) | −0,03 pp [−0,10; +0,05] |

El simulador usa Showdown Gen 9, rivales programados, dos asignaciones de equipo y equipos convencionales y recombinados. Se agruparon las diferencias por semilla; un empate o un tope no cuenta como victoria. Por separado, frente a 1.7.55 fueron +0,02 y +0,23 pp; frente al alumno, +0,03 y −0,09 pp. Son resultados pareados del simulador, no de la IA de la ROM original. No se alcanzó el criterio de superioridad del experimento. [Datos resumidos, grupos, comparaciones y huellas SHA-256](resultados-showdown-1.7.58.json).

### Verificar el binario, sin ROM

Desde la raíz, con Python, Node y Zig 0.17.1:

    python nativo/compilar-challenge.py --wasm --wasm-audit
    node nativo/test-instalacion-reto.cjs
    python entradas/activacion-arm.py

La compilación comprueba las fuentes congeladas, el hash Thumb y la igualdad de ambos HTML con él. El WASM de publicación se contrasta con el hash del banco; el WASM de auditoría solo inspecciona entradas y no se usa para jugar. Con las dependencias de [la guía del simulador](../simulador/README.md), ejecuta `node entradas/test-privacidad.cjs` para comprobar que cambiar los datos ocultos (incluida Ilusión) no cambia las entradas de la capa nueva. Los controles ARM usan Unicorn; no representan milisegundos en hardware.

El actualizador se verificó en navegador sobre una copia privada 1.7.55, incluido el guardado idéntico y la ausencia de cambios al ejecutar una segunda actualización. En melonDS, **Continuar** llegó al combate, hizo un relevo tras un KO y volvió al menú. Esa ruta comprueba continuidad, no que la capa de Rescate se activara allí. No se distribuyen ROMs, partidas ni estados del emulador.

## 1.7.55

El perfil del generador, el actualizador y el simulador local es **veto_fv**: relevo después de un KO y revisión defensiva de un cambio ya propuesto. No incluye las variantes agresivas, los ajustes de Explosión y Autodestrucción de 1.7.56 ni su índice de movimientos posibles.

| Banco Showdown | 1.7.53 | 1.7.55 | Diferencia (IC 95 %) |
| --- | ---: | ---: | --- |
| Primera reserva | 3.270 / 5.760 | 3.375 / 5.760 | +1,82 pp [+0,95; +2,69] |
| Réplica | 1.622 / 2.880 | 1.626 / 2.880 | +0,14 pp [−1,05; +1,32] |

Se usaron tres rivales programados, dos orientaciones y equipos convencionales o con movimientos y habilidades recombinados. Se conservaron empates, topes y órdenes rechazadas en los resultados. El IC agrupa por semilla y rival. Los datos no prueban una ventaja replicada ni miden victorias frente a la IA original de la ROM. [Resultados completos](resultados-showdown-1.7.55.json).

Para reproducir, prepara el [laboratorio](../simulador/README.md) y ejecuta estos comandos desde el clon:

```sh
python3 nativo/compilar-challenge.py
node nativo/test-instalacion-reto.cjs
RETO_EXPECT_POLICY49=1 RETO_EXPECT_POLICY50=53 RETO_FORCED55=1 python3 nativo/test-challenge.py
python3 nativo/comparar-dano-1755.py run eval53-1.7.53 challenge --bank first --start 614610000 --pairs 480 --chunk 160 --ref eval53-1.7.53
python3 nativo/comparar-dano-1755.py run eval53-1.7.53 challenge --bank repeat --start 618610000 --pairs 240 --chunk 120 --ref eval53-1.7.53
```

El ARM ocupa 19.368 de 20.144 bytes disponibles. El overlay 170 pasa de 29.248 a 31.808 bytes en RAM, sin variar el tamaño del cartucho. En melonDS se comprobó Continuar desde un guardado normal y el relevo después de un KO; se preservó el guardado. No es una prueba de toda la campaña, de una Nintendo DS física ni de generación completa desde una ROM limpia.

## 1.7.53

**Qué cambia.** En individuales, al elegir el relevo después de una baja, no basta con comparar tipos o velocidades. La IA estima si un ataque con PP puede rematar antes de que el rival responda, sin sumar la prioridad de un movimiento débil al daño de otro. Usa los ataques ya revelados, los PS tras entrar y las habilidades observadas que anulan inmunidades. Un empate de velocidad no se trata como una victoria segura. Si ambos activos han caído se conserva el orden legal del juego. En dobles se mantiene el criterio de 1.7.50.

**Cómo se eligió.** Cuatro pasadas del simulador sintético: 5.832 combinaciones iniciales y un control, 112 perfiles reevaluados, 972 variantes de cambios voluntarios y dos controles, y 1.728 variantes de relevo y dos controles. Se probaron respectivamente 288, 4.200, 600 y 540 semillas por rival, ocho rivales, ambos repartos de equipos y dos escenarios: 117.404.928 partidas del modelo rápido. No son combates emulados, ni observaciones independientes, ni todas las secuencias posibles del juego. La última matriz se reproduce con `python nativo/barrido-relevos-1753.py`. El perfil 599 llegó a la validación después de una criba adicional con Showdown y de comprobar que cabía en el juego. La política quedó fijada antes de la validación.

### Pruebas independientes

Los porcentajes cuentan las victorias sobre **todas** las partidas, incluidos los empates en el denominador. Convencional usa equipos generados en Showdown. Recombinado reparte movimientos y habilidades entre los doce miembros de esos equipos. Este último es una prueba de estrés; no reproduce el randomizador del juego.

| Versión | Convencional / 7.200 | Recombinado / 7.200 | Victorias / 14.400 | Empates por límite |
|:--|--:|--:|--:|--:|
| 1.7.46 | 4.105 | 3.657 | 7.762 (53,90 %) | 14 |
| 1.7.50 | 4.215 | 3.866 | 8.081 (56,12 %) | 5 |
| 1.7.53 | 4.277 | 3.827 | 8.104 (56,28 %) | 13 |

- [43.200 combates Showdown](resultados-showdown-1.7.53.json). Tres rivales de control: `reference`, `builder` y `counterread`. Cada uno usa 1.200 semillas distintas y se juegan ambos lados. Se compara la misma semilla entre versiones, se agrupan los dos lados y los dos escenarios y se calcula un intervalo normal aproximado por estrato. La diferencia conjunta es **+2,375 puntos** sobre 1.7.46 (IC 95 %: +1,448 a +3,302) y **+0,160** sobre 1.7.50 (−0,545 a +0,865). Contra esta última no se distingue una mejora global de la variación muestral: hay 62 victorias más en convencional y 39 menos en recombinado.
- [4.800 duelos directos contra 1.7.50](resultados-duelo-1.7.53.json). La 1.7.53 ganó 2.511 (52,31 %; IC 95 %: 50,94 a 53,68 %). Fueron 1.214/2.400 en convencional y 1.297/2.400 en recombinado. Se intercambiaron tanto los equipos como el controlador de cada lado. El intervalo se calcula agrupando las ocho partidas de cada una de las 600 semillas. Es un duelo específico, no una estimación frente a todos los rivales.
- [4.800.000 partidas sintéticas de validación](resultados-6v6-1.7.53.csv). Con 50.000 nuevas semillas, ocho políticas, dos repartos y dos escenarios por versión, la tasa de victoria fue 66,74 % en 1.7.46, 69,11 % en 1.7.50 y 70,40 % en 1.7.53. Este modelo rápido no usa Showdown y sus tasas no son comparables con las anteriores.

### Qué se gana y qué se pierde

Frente a los tres rivales, los relevos que llegaron a su primer turno y cayeron sin actuar pasaron de 3.815/59.449 (6,42 %) en 1.7.50 a 3.553/59.236 (6,00 %) en 1.7.53. A cambio, los KO inmediatos bajaron de 14.262 a 13.529 y las entradas fallidas subieron de 197 a 229. La versión nueva evita parte de las bajas rápidas, pero no siempre convierte esa supervivencia en una victoria.

El adaptador no ejecuta la ROM. Estima daño y orden; Showdown resuelve las acciones. La 1.7.53 recibió 138 rechazos en 420.324 solicitudes propias, para los que se usó la acción predeterminada. Se contaron también los rechazos del otro lado y los empates por límite (120 turnos o 300 fases); no se borraron partidas por este motivo. En los duelos hubo 73 rechazos entre ambos lados y ningún empate. Los resultados son estimaciones, no una garantía de dificultad ni un óptimo universal.

El [laboratorio](../simulador/README.md) permite ver qué ocurre al cambiar **una sola elección**. En una muestra separada de 480 emparejamientos, 340 mostraron una primera diferencia. Se excluyeron dos comparaciones por límites o rechazo y se muestran los 93 casos en que cambió el resultado. No se usaron esos ejemplos para volver a ajustar la política.

### Reproducción

Desde la raíz, tras la [preparación de referencias](../simulador/README.md#preparar-desde-el-código-fuente):

    python nativo/evaluar-reto.py six --tag validacion --variants 1.7.46 1.7.50 1.7.53 --start 438210000 --pairs 50000
    python nativo/validar-reto-1753.py --jobs 4
    python nativo/validar-duelo-1753.py --jobs 4
    node nativo/test-instalacion-reto.cjs
    RETO_EXPECT_POLICY49=97 RETO_EXPECT_POLICY50=53 python nativo/test-challenge.py
    RETO_EXPECT_POLICY49=97 python nativo/test-challenge.py --priority-switch
    RETO_EXPECT_POLICY49=97 python nativo/test-challenge.py --matriz-relevos-1749

Las pruebas de ARM requieren Unicorn. La compilación con Zig 0.17.1 ocupa 17.548 de los 17.584 bytes reservados en el overlay 170, con 36 libres. El instalador comprueba el espacio, la versión y los enganches antes de escribir en la copia. Se verificaron los dos HTML con datos sintéticos, la migración de copias ya aleatorizadas desde 1.7.46 y 1.7.50, la identidad del guardado y la segunda actualización sin cambios. Con una copia privada se probó **Continuar** en melonDS, el acceso a un combate de entrenador, una baja y la selección del siguiente Pokémon. Las tres versiones eligieron el mismo relevo en ese combate: es una prueba de funcionamiento, no de superioridad táctica. La generación completa desde una ROM limpia no se probó con una imagen real en esta tanda.

Para verificar la reparación de cabeceras sin escribir en disco, usa `node nativo/test-challenge-load.cjs --updated copia.nds` con una copia que ya tenga Reto, o quita `--updated` para probar también la generación desde una copia limpia.

## 1.7.46

En individuales, Reto valora dormir al rival cuando es más rápido y sus ataques directos hacen poco daño. No bonifica Somnífero ni Espora contra tipos Planta. El simulador descarta Poltergeist tras observar la pérdida del objeto rival.

Se probaron ambos lados de 631879, 631883 y 631887. En 631883 Houndoom usó Danza Aleteo, Somnífero y Teraexplosión frente a Electivire. Ganó sin órdenes rechazadas. Las otras dos parejas siguen con doble derrota. En 631879 el simulador repetía Poltergeist tras perder Glimmora su Globo Helio. La corrección del simulador no bastó para ganar. En 631887 ambos equipos sufrieron barridos tras aumentos ofensivos.

Con el protocolo de 1.7.42, A pasó de 20 a 21 victorias de 40. B conservó 27 de 40 y los controles 29 de 50 y 27 de 40. Los otros 169 ganadores no cambiaron. Persisten dos órdenes rechazadas en A y una en B fuera del emparejamiento recuperado. Las semillas se reutilizaron para ajuste. No se midió generalización.

## 1.7.45

En individuales, Reto valora abrir con Trampa Rocas cuando es más rápido, estima poco daño directo y no detecta peligro inmediato. Respeta las rocas ya puestas y los remates disponibles.

Se aislaron las cuatro parejas de A con dos derrotas en 1.7.44 y se probaron ambos lados. En 631881 Manaphy abrió con Trampa Rocas y ganó un combate sin órdenes rechazadas. Persisten las dobles derrotas de 631879 (daño repetido de Movimiento Sísmico y Taladradora), 631883 (presión de Regigigas y recuperación de Electivire) y 631887 (seis bajas frente a rivales potenciados por lado). Son observaciones de los registros. Se descartó una variante de 631887 porque la victoria dependía de la acción por defecto tras un cambio rechazado.

Con el protocolo de 1.7.42, A pasó de 19 a 20 victorias de 40. B conservó 27 de 40 y los controles convencionales 29 de 50 y 27 de 40. Solo cambió un ganador. Se mantuvieron dos órdenes rechazadas del rival en A y una de la IA en B. Muestras usadas para ajuste, sin validación independiente.

## 1.7.44

En individuales, Reto evita quedar bloqueado por un objeto Elección en Sorpresa o Escaramuza si no prevé un KO. También limita los cambios voluntarios consecutivos y el regreso inmediato al Pokémon anterior.

Cada grupo remix contiene 20 parejas de equipos y dos combates por pareja con lados intercambiados. En 1.7.43, A ganó ambos lados en 3 parejas, repartió victorias en 12 y perdió ambos en 5. B ganó ambos en 7 y repartió 13. Las derrotas de A incluyeron 27 cambios rápidos y 13 retornos, frente a 3 y 0 en B. Son recuentos de eventos y pueden concentrarse en un combate.

En la semilla 631893, Gardevoir con Pañuelo Elección alternaba Sorpresa y cambios ante Bellibolt. El ajuste eliminó el bucle, pero no recuperó esa derrota. La victoria adicional llegó en 631884. A pasó de 18 a 19 victorias de 40 y de 109 a 95 cambios voluntarios. B mantuvo 27 de 40. Los 90 resultados convencionales se conservaron (56 victorias). Mismas semillas y comandos que en 1.7.42. Showdown aplicó la acción predeterminada en dos cambios rechazados del rival en A y uno de la IA en B. Son pruebas de ajuste, no una estimación independiente.

## 1.7.43

En individuales, si la IA es más rápida, resiste la cobertura estimada y quedan movimientos rivales por revelar, al evaluar rutas de dos o tres golpes reserva al menos la mitad de sus PS máximos por intercambio expuesto. Es una estimación de riesgo que no altera el daño real ni la memoria de movimientos.

Se repitieron los cuatro grupos de 1.7.42 con los mismos equipos, lados y semillas. En remix se mantuvieron 18/40 y se pasó de 26 a 27/40. En expert se mantuvieron 29/50 y 27/40 sin cambios de ganador. Las dos órdenes rechazadas en la primera serie remix corresponden a cambios del rival atrapado. Los 170 combates se usaron para ajustar y comparar variantes. Una sola victoria adicional no demuestra una mejora general.

## 1.7.42

En Reto, tras ver dos movimientos distintos, al menos uno ofensivo, la IA estima la cobertura rival por los ataques observados. Al elegir un relevo valora más la velocidad si también puede amenazar al rival.

Se reprodujeron las 23 derrotas de la serie remix de 1.7.41. Hubo 74 bajas sin actuar en el turno y 15 partidas con al menos un ataque resistido al cambiar el rival. Estas coincidencias no prueban una causa única.

| Semilla, pares y modo | Victorias 1.7.41 → 1.7.42 | Bajas sin actuar | Cambios voluntarios |
| --- | --- | --- | --- |
| 631875, 20 remix | 17 → 18 | 102 → 100 | 95 → 110 |
| 753200, 20 remix | 27 → 26 | 89 → 79 | 89 → 94 |
| 473120, 25 expert | 29 → 29 | 123 → 126 | 119 → 122 |
| 591270, 20 expert | 25 → 27 | 84 → 87 | 71 → 80 |

Con ambos lados, 44/80 en ambas versiones en remix y 54/90 frente a 56/90 en equipos convencionales. Se probaron varias alternativas, por lo que estos resultados no son una validación independiente. Showdown rechazó dos cambios del rival atrapado en la primera serie de 1.7.42 y uno de la IA en la segunda de 1.7.41. El simulador usó su acción predeterminada. Se mantuvo la misma política del rival. Reproducir con el procedimiento de 1.7.41 y las semillas de la tabla.

## 1.7.41

Reto evalúa los niveles actuales de Ataque, Defensa, Ataque Especial, Defensa Especial y Velocidad. Tras observar cuatro movimientos deja de suponer que el rival ataca con sus tipos en la estimación de cobertura.

Se reprodujeron las 22 derrotas de 1.7.40 en las semillas 473120–473144. En 17 hubo bajas contra rivales con mejoras ofensivas, en 9 contra rivales con Velocidad aumentada y en 16 ataques resistidos al cambiar el rival. Las categorías se solapan.

| Semilla inicial y pares | Victorias 1.7.40 → 1.7.41 | Bajas ante rivales con mejoras ofensivas | Cambios voluntarios |
| --- | --- | --- | --- |
| 473120, 25 | 28 → 29 de 50 | 53 → 46 | 105 → 119 |
| 591270, 20 | 25 → 25 de 40 | 34 → 33 | 72 → 71 |
| 631875, 20 con remix | 17 → 17 de 40 | 49 → 44 | 95 → 100 |

Se probaron variantes en estas muestras, que sirven para desarrollo y no para validación independiente. No hubo órdenes rechazadas en las versiones comparadas. Usar el mismo programa con los dos WASM, por ejemplo `node nativo/test-showdown.cjs 631875 20 expert challenge.wasm remix`. Omitir remix para los dos primeros grupos. El modo remix redistribuye los conjuntos completos de movimientos y las habilidades por separado entre los doce participantes de Showdown y conserva objetos y niveles. Es una aproximación al randomlocke. La IA no recibe el modo.

## 1.7.40

En individuales, Reto valora cambiar desde el primer aumento ofensivo rival y favorece relevos capaces de atacar por la defensa que menos ha subido.

Comparación con 1.7.39 en Showdown, modo expert, 6 contra 6 con equipos intercambiados. Se contaron bajas de la IA con Ataque o Ataque Especial rival por encima del nivel inicial al tomar la decisión. Es una asociación, no una atribución de causa.

| Semillas | Victorias 1.7.39 → 1.7.40 | Bajas ante rivales potenciados | Cambios voluntarios |
| --- | --- | --- | --- |
| Ajuste 316701–316750 | 60 → 62 de 100 | 105 → 97 | 178 → 185 |
| Validación 473120–473144 | 28 → 28 de 50 | 53 → 53 | 104 → 105 |

En validación no cambió ningún ganador. La mejora observada en ajuste no demuestra una mejora general. Para reproducir con cada versión compilada, ejecutar `node nativo/test-showdown.cjs 316701 50 expert challenge.wasm` y `node nativo/test-showdown.cjs 473120 25 expert challenge.wasm`.

## 1.7.39

En individuales, Reto exige más PS y margen de supervivencia para potenciarse. Conserva la prioridad para infligir daño antes de caer.

Showdown 6 contra 6, modo expert, semillas 316701–316750, ambos lados. Reproducción con `node nativo/test-showdown.cjs 316701 50 expert challenge.wasm` tras compilar cada versión. De las 41 derrotas de 1.7.38, 29 incluyeron bajas ante rivales potenciados y 20 bajas tras un ataque resistido. Las categorías se solapan y no prueban causalidad. En 12 hubo una baja sin actuar con prioridad disponible.

1.7.39 ganó 60 de 100 frente a 59 de 1.7.38. Conservó 57 victorias, recuperó tres y cedió dos. Cero órdenes rechazadas en la variante final. Se probaron cinco variantes sobre esta misma muestra, por lo que el resultado es de ajuste y requiere validación independiente. Las bajas ante rivales potenciados en derrotas pasaron de 75 a 78.

## 1.7.38

Con los mismos equipos y ambos lados, 1.7.33 y 1.7.34 ganaron respectivamente 620 y 614 de 1000 (semillas 165000–165499), y 595 y 598 de 1000 (208000–208499). El orden se invierte según la muestra. En 241000–241999, 1.7.34 ganó 1144 de 2000 (57,20 %) y 1.7.35 ganó 1153 (57,65 %). Esa diferencia pequeña no demuestra una mejora general.

En 1.7.38 se comprobaron reglas con nativo/test-challenge.py y simulador/test-reglas.cjs. No se estimó un nuevo porcentaje de victorias.

## Remates y preparación en 1.7.35

[Registro de resultados y parejas](resultados-showdown-1.7.35.json) · [Jugar en el laboratorio](../simulador/README.md).

Se reprodujeron las 598 victorias de la 1.7.34 con semilla inicial 208000. En el ajuste se compararon cuatro alternativas iniciales frente a la base sobre 125 parejas desde 226000 y otras cuatro sobre 250 parejas desde 228000. La elegida ganó 308/500 frente a 304/500. Exige renunciar a una mejora ofensiva en la evaluación de ritmo si hay un remate y se tiene ventaja de velocidad. Reduce el umbral de PS del 72 % al 52 % para otras oportunidades, contempla Desarrollo y añade Cambio de Marcha y Danza Triunfal a las respuestas a Protección.

| Semillas | 1.7.34 | 1.7.35 |
| --- | ---: | ---: |
| 241000–241499 | 587 | 591 |
| 241500–241999 | 557 | 562 |

En 2.000 partidas por versión, la referencia ganó 1.144 y la candidata 1.153. Hubo un empate por versión. La diferencia es +0,45 puntos porcentuales, con intervalo aproximado del 95 % de −0,75 a +1,65 puntos según el error estándar de las diferencias entre parejas. No hay evidencia suficiente de mejora global. Se resolvieron por defecto 31 y 32 órdenes respectivamente. El perfil mixto es programado y no está validado contra jugadores profesionales.

Otra tanda exploratoria ensayó cuatro variantes en las mismas 250 parejas. La que dio más peso a estados obtuvo 312/500 y después 1.153/2.000 frente a 1.148/2.000 en las semillas 260000–260999. No se incorporó.

Para reproducir la tabla, compila la referencia 19b3005 como base.wasm y la versión actual como challenge.wasm. Ejecuta las instrucciones de abajo con 241000 y 241500 como inicio, 500 parejas y modo expert para cada WASM. El adaptador compartido conserva la política del rival. El laboratorio registra órdenes humanas en lugar de invocar esa política.

## Remates en 1.7.34

[Resultados por pareja](resultados-showdown-1.7.34.json). En la validación independiente, el mismo jugador mixto afrontó las semillas 208000 a 208499 con ambos equipos en cada cruce.

| Versión | Ganadas | Perdidas | Empates | Cambios voluntarios | Entradas con golpe supereficaz |
|---|---:|---:|---:|---:|---:|
| 1.7.33 | 595 | 404 | 1 | 1.761 | 35 |
| 1.7.34 | 598 | 401 | 1 | 1.747 | 33 |

El 59,8 % queda por debajo del objetivo del 70 %. El intervalo aproximado del 95 % para la diferencia entre versiones es de −0,83 a +1,43 puntos porcentuales, usando las 500 diferencias por pareja. No se acredita un aumento global. Las dos versiones registraron 13 órdenes rechazadas entre ambos bandos y Showdown eligió la opción por defecto. Los ataques resistidos en turnos de relevo del rival bajaron de 872 a 861. La señal de posible remate fallido subió de 314 a 325 y puede incluir errores de precisión o de estimación.

Durante el ajuste se ejecutaron cinco grupos de ocho variantes de 200 partidas y una comparación adicional de tres variantes de 500. Los grupos compartieron equipos internamente. Se descartó desempatar por potencia bruta, que ganó 287 de 500 frente a 290 de referencia. La corrección elegida distingue varios ataques de dos turnos, contempla Hierba Única y da una pequeña ventaja a ataques ordinarios precisos que también pueden rematar. Las pruebas ARM cubren Golpe Fantasma, Hierba Única, Caída Libre y Doble Filo. La estimación de carga no consulta el tiempo atmosférico, por lo que puede infravalorar Rayo Solar y Cuchilla Solar bajo sol. Esta regla usa una lista de movimientos y no cubre automáticamente los añadidos del hack.

Para repetir la validación usar el procedimiento de compilación de abajo con el código de 6475e3a para nxt0.wasm y con la 1.7.34 para safe1.wasm. Ejecutar `node nativo/test-showdown.cjs 208000 500 expert safe1.wasm` y repetir con nxt0.wasm.

## Daño y control de combate en 1.7.33

[Resultados de validación por pareja](resultados-showdown-1.7.33.json). Semillas 165000 a 165499, reservadas hasta congelar la candidata. Cada pareja se juega en ambos sentidos. El rival mixto, el adaptador y los equipos son iguales para ambas versiones. El motor ejecuta las decisiones del código C compilado a WebAssembly.

| Métrica en 1.000 partidas | 1.7.32 | 1.7.33 |
|---|---:|---:|
| Victorias | 549 | 620 |
| Derrotas | 451 | 379 |
| Empates | 0 | 1 |
| Cambios voluntarios | 1.884 | 1.791 |
| Cambios consecutivos | 32 | 22 |
| Bajas contra un rival con Ataque o Ataque Especial aumentado | 1.033 | 916 |
| Bajas al cambiar | 34 | 40 |
| Entradas que reciben un golpe supereficaz | 59 | 50 |
| Ataques resistidos en turnos de relevo del rival | 798 | 865 |

El avance es de 7,1 puntos porcentuales. Intervalo aproximado del 95 % de +4,24 a +9,96 puntos con el error estándar de las diferencias entre versiones por pareja. El 62 % de victorias queda por debajo del objetivo del 70 %. En la comparación de ajuste con semillas 145000 a 145499 la misma candidata obtuvo 592 victorias frente a 572, por lo que la magnitud de la mejora varía entre muestras.

En las 379 derrotas y el empate de la candidata, el registro recoge 1.442 bajas sin ejecutar movimiento, 810 tras actuar y 26 durante cambios voluntarios. De las bajas sin actuar, 103 ocurrieron con alguna opción de prioridad con daño estimado positivo. Eso no garantiza que fuera a funcionar ni que evitase el KO. El historial de la última acción de cada Pokémon puede abarcar entradas diferentes. Los eventos de resistencia y cambio se cuentan en la misma resolución y pueden incluir pivotes. Son pistas para revisar las derrotas, no causas demostradas. Showdown resolvió por defecto 19 de las 51.563 órdenes de ambos bandos en la candidata.

### Ajuste previo

Se probaron cinco grupos de ocho combinaciones, 8.320 combates en total contando las referencias repetidas. La tabla presenta la mejor puntuación de cada grupo. Las semillas se comparten dentro del grupo. Las variantes experimentales locales incluyen combinaciones descartadas que no pasaron a la ROM.

| Primera semilla | Decisiones estudiadas | Mejor resultado de ajuste |
|---|---|---:|
| 113000 | Golpes potentes, preparación, contramedidas | 152/240 |
| 115000 | Recuperación, velocidad, pantallas y prioridad | 121/200 |
| 125000 | Lectura de cambios, cobertura, trampas | 138/200 |
| 130000 | Remates, pivotes y estados | 117/200 |
| 135000 | Control de mejoras y riesgo de cambiar | 125/200 |

La variante de 138/200 cayó a 583/1.000 en otra tanda. La elegida hizo 124/200 en el último grupo, con 344 cambios frente a 383 de la que ganó 125. El ajuste separa ataques inmediatos de los repetibles a dos turnos, da más valor a Desarme y a una prioridad de emergencia, y reserva la utilidad defensiva para enfrentamientos sin un remate cercano.

Para reproducir la validación seguir la compilación indicada más abajo con salida end7.wasm y ejecutar `node nativo/test-showdown.cjs 165000 500 expert end7.wasm`. Repetir con challenge.c de 96d9d58 como doom0.wasm manteniendo el adaptador actual. Las cifras no son una medida de victorias contra humanos ni una ejecución de melonDS.

## Selección de reservas en 1.7.32

[Resultados por pareja](resultados-showdown-1.7.32.json). Cada fila usa las mismas 500 parejas de equipos con los lados intercambiados, semillas 91000 a 91499. Las tres versiones comparten el adaptador corregido y la misma política rival. La primera columna identifica los binarios previous, challenge y v2 respectivamente.

| Versión | Ganadas de 1.000 | Cambios voluntarios | En turnos consecutivos | Regresos en dos turnos | Golpe supereficaz al entrar | KO al entrar |
|---|---:|---:|---:|---:|---:|---:|
| 1.7.30 | 547 | 2.224 | 38 | 131 | 79 | 54 |
| 1.7.31 | 543 | 2.242 | 38 | 131 | 79 | 54 |
| 1.7.32 | 550 | 1.869 | 26 | 84 | 48 | 39 |

El porcentaje de entradas que reciben daño supereficaz baja del 3,52 % al 2,57 % frente a la 1.7.31. Los regresos cuentan órdenes voluntarias que recuperan al Pokémon retirado en el cambio voluntario anterior. Se excluyen sustituciones obligatorias. Se cuentan eventos en la resolución del turno, que puede incluir efectos adicionales. Showdown rechazó 25 de 50.854 órdenes entre ambos bandos en la 1.7.32 y eligió la acción por defecto.

En las 450 derrotas de la 1.7.32 hubo 1.634 bajas sin ejecutar movimiento ese turno, 1.039 tras actuar y 27 durante un cambio voluntario. Las bajas sin acción incluyen interrupciones y estados, además de rivales más rápidos. Reducir las malas entradas ayuda poco por sí solo. Los intervalos aproximados del 95 % para la diferencia de victorias, calculados sobre las 500 diferencias por pareja, son de −2,31 a +2,91 puntos frente a la 1.7.30 y de −1,89 a +3,29 frente a la 1.7.31. No se acredita un aumento de victorias ni se alcanza el objetivo del 70 %.

Durante el ajuste se cruzaron ocho variantes de lectura del cambio, cautela al potenciarse, velocidad, resistencia y exigencia de cobertura. En las semillas 60000 a 60099 obtuvieron 135, 135, 136, 135, 134, 134, 133 y 132 victorias de 200 respectivamente. La tercera variante (v2) conservó la lectura de la 1.7.31 y dio más peso a la resistencia al elegir sustituto. La tanda comparativa también se consultó durante el desarrollo. Los intervalos son descriptivos.

En una validación independiente de v2 con las semillas 104000 a 104499 se obtuvieron 548 victorias, 451 derrotas, un empate y 1.895 cambios voluntarios. Es el cuarto registro del JSON.

El adaptador ahora pasa al código C los movimientos y PP de las reservas. También estima más efectos de potencia, clima y habilidades al elegir acciones. El rival mixto conserva su política. Para repetir la prueba, compilar como abajo con salida v2.wasm y ejecutar `node nativo/test-showdown.cjs 91000 500 expert v2.wasm`. Usar el mismo script con el código C de f4033fb para challenge.wasm y la adaptación de la 1.7.30 descrita al final para previous.wasm. Los registros pairs codifican victoria con 1, derrota con −1 y empate con 0.

## Resultados históricos de 1.7.31 con el adaptador anterior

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
