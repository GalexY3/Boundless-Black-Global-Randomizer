# Reto · Laboratorio 6 contra 6

## 1.7.38

El panel Equipo observado conserva los rivales vistos y lo que han revelado hasta el final del combate. Las puntuaciones indican por qué se descartan movimientos. Los apuntes sirven para revisión manual y no entrenan automáticamente la IA. Reinicia el laboratorio si ya estaba abierto.

En Windows abre **Abrir simulador.cmd** desde la raíz de la copia preparada. Deja abierta la consola mientras juegas. El servidor escucha en http://127.0.0.1:17357 y mantiene un combate a la vez. Cerrar la consola termina la partida activa y conserva el diario.

1. Elige semilla y líder. Puedes pegar equipos de seis especies distintas en formato Showdown. Si un campo queda vacío se usa el generador aleatorio de novena generación. Se utiliza el formato personalizado, sin validación de legalidad competitiva.
2. Elige un movimiento o un relevo, anota tu predicción y confirma. Si ambos bandos deben actuar, Showdown registra la orden de la IA antes de recibir la tuya. El diario marca los relevos obligatorios como fases separadas. Un relevo tras un debilitamiento puede usar los ataques revelados en la jugada anterior.
3. Valora cada respuesta y guarda una evaluación. Puedes ocultar las puntuaciones hasta el final. El desglose muestra las estimaciones del motor, no probabilidades ni una explicación causal. En los cambios verás los tipos de daño revelados que afectan al relevo. Los nombres de movimientos, tipos y eventos usan la terminología inglesa de Showdown.
4. Encontrarás un JSON por partida en `local/partidas`. El botón **Guardar JSON** descarga otra copia. Incluye ambos equipos completos, acciones, alternativas puntuadas, eventos, notas y valoraciones. Si quieres jugar a ciegas espera al final para leer el archivo. Comparte únicamente los registros que quieras analizar. No se envían automáticamente ni modifican la IA.

## Preparar desde un clon nuevo

Node 22 o 24, npm y Zig 0.17.1 en PATH. Desde la raíz:

```powershell
npm install --prefix local/real6 --ignore-scripts --no-audit --no-fund @pkmn/sim@0.11.3 @pkmn/randoms@0.11.3
zig cc -target wasm32-freestanding -O2 -fno-sanitize=all -g -nostdlib '-Wl,--no-entry' '-Wl,--export-dynamic' '-Wl,--export-memory' -mbulk-memory nativo/test-showdown.c -o local/real6/challenge.wasm
node simulador/test.cjs
node simulador/servidor.cjs
```

El simulador comparte `challenge.c` y el adaptador de [las pruebas](../nativo/pruebas-showdown.md). Showdown resuelve las acciones y el adaptador aproxima el daño y la puntuación inicial. No reproduce los scripts Expert de DS, la aleatorización de la ROM, las formas exclusivas ni la teracristalización. La partida termina en empate si supera 120 turnos o llega a 300 fases. Los eventos originales permiten detectar órdenes rechazadas y acciones automáticas.
