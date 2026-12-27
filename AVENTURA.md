# Boundless Black 2 · 1.7.59

Variante experimental de a4a339f9a4805581fb1486048ce4e3385350677d (1.7.58). Elige Challenge en el juego. La dificultad Normal conserva su IA habitual.

## Cambios

- La IA comprueba inmunidades conocidas antes de usar Onda Trueno y evalúa si paralizar permitirá adelantar al rival. Amplía las oportunidades para usar movimientos de apoyo cuando no espera un KO inmediato. Mantiene el historial y el evaluador de cambios de Rescate. Usa 20.840 de 21.168 bytes.
- Al randomizar objetos o regalos, el filtro retira medicinas de PS, PP y estados, revivir, repelentes, cuerdas huida, muñecos y flautas de encuentro o estado. Conserva bayas, vitaminas, Más PP, PP Máx. y Caramelos Raros. Las papeleras de MT mantienen las MT. Se filtran las recompensas sustitutivas. El catálogo compartido por partida puede afectar también a los comercios que usen sus mismas entradas.
- Ruta 14 en la copia de prueba. Hay siete recogidas globales ya modificadas y una megapiedra del evento local 6 del banco 748. Se sustituye el ID 710 por el 701. Se respetan los índices dinámicos 63 y 64, que apuntan al catálogo y no son objetos literales. No reaparecen objetos ya recogidos.
- La ROM base solo recibe la IA. La copia de prueba recibe IA y limpieza de premios. Se comprobaron los equipos, encuentros, estadísticas y tiendas frente a cada archivo de origen. Se verificaron también los scripts de la base sin randomizar. No se editaron guardados ni se probó la ejecución en melonDS.

## Banco de pruebas

Se extrajeron 117 Pokémon de 22 equipos de la ROM original. IDs 764–781 y 824–826, 1258. Incluyen ocho líderes, Liga, campeona, revanchas y cuatro variantes de Hugh. Showdown Gen 9 aproxima la ROM. Se importaron especies, formas, niveles, movimientos, objetos y habilidades. Los IV se aproximaron a partir del byte de dificultad. No se reproducen todos los efectos propios de Boundless ni las decisiones de su IA original.

La IA controla el primer equipo. El rival usa la política reference de GitHub. Cada comparación mantiene semilla, equipos y orden. Los rivales generados se igualan en número y niveles, aunque pueden tener evoluciones o movimientos inaccesibles al principio de la historia. No interpretar las tasas como probabilidades de victoria de una persona.

| Serie | Combates por versión | Victorias 1.7.58 | Victorias local |
|---|---:|---:|---:|
| Desarrollo desde 2200 | 660 | 279 | 283 |
| Validación desde 22000 | 1320 | 508 | 507 |
| Comprobación desde 66000 | 880 | 355 | 356 |
| Cruces de la aventura | 462 | 271 | 269 |

Las dos series posteriores al desarrollo empatan a 863 victorias de 2200. Los cruces incluyen cada pareja en ambas direcciones, recortan al tamaño del equipo menor y equiparan niveles por puesto. Se registran órdenes rechazadas por atrapamiento y se conservan las resoluciones del simulador. No hay evidencia de superioridad general.

## Reproducción desde la raíz del repositorio

Con las dependencias de Showdown de la 1.7.58 en local/real6/node_modules, Zig 0.17.1, Python y Node. Configura BB_ROM con la ruta de la ROM base y BB_RANDOM con la de una ROM randomizada de prueba con la piedra original de la Ruta 14 para las pruebas de actualización. Los equipos se extraen localmente.

```
python nativo/compilar-challenge.py --wasm
node nativo/test-instalacion-reto.cjs
node extract.cjs
node nativo/aventura.cjs 2200 660 expert challenge-1759.wasm
node nativo/cruces.cjs 0 462 expert challenge-1759.wasm
node check.cjs old static dynamic run
```

Para comparar, repetir con challenge-1758.wasm. La compilación de referencia se ejecuta en la revisión original antes de aplicar el parche. Los ficheros de resultados conservan cada semilla, entrenador y desenlace.
