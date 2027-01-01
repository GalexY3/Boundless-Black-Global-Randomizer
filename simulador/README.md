# Reto · Laboratorio 6 contra 6

## 1.7.47

[Descargar el laboratorio web 6 contra 6](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/raw/refs/heads/main/docs/index.html). Abre el HTML en el navegador sin instalar Node ni cargar una ROM. Randomlocke es opcional y conserva objetos y niveles. Al terminar puedes revisar el registro y compartirlo en una incidencia pública de GitHub con tus notas y valoraciones. El randomizador y el actualizador incluyen el enlace al laboratorio.

### Jugar en el navegador

La web guarda la última partida en el almacenamiento local del navegador cuando está disponible. Antes de empezar otra partida o cambiar de versión, descarga el JSON si quieres conservarla. No se envían automáticamente datos a GitHub. La versión con servidor local sigue guardando los JSON en `local/partidas`.

Activa **Randomlocke** para redistribuir por separado habilidades y conjuntos completos de movimientos entre los doce Pokémon generados. Los objetos y niveles se mantienen. El algoritmo coincide con el modo remix de las pruebas, sin reproducir todos los cambios de una ROM. Los equipos pegados tienen prioridad y se eliminan los apodos. La IA no recibe el modo.

### Compartir en GitHub

1. Termina el combate y guarda tus comentarios. Abre **Compartir partida en GitHub** y elige **Revisar publicación**.
2. Revisa las notas, predicciones, valoraciones, equipos y órdenes. Quita datos personales antes de aceptar. La incidencia será pública bajo tu cuenta de GitHub. La versión pública omite las puntuaciones internas y el historial largo de eventos.
3. Marca la autorización para esa partida y pulsa **Preparar para GitHub**. Los registros breves se precargan en la URL de la incidencia. Para los largos, pega el texto copiado en la descripción o adjunta el JSON público según indique la página.
4. Abre GitHub, inicia sesión y confirma la creación de la incidencia. Hasta entonces el registro no está guardado en el repositorio. No se necesitan credenciales en el laboratorio. [Ver partidas compartidas](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/issues?q=is%3Aissue%20in%3Atitle%20%22%5BReto%22).

### Generar la web

Tras compilar el WASM con las instrucciones de abajo, ejecuta desde la raíz en Node 22:

```powershell
npm install --prefix local/real6 --ignore-scripts --no-audit --no-fund --save-exact esbuild@0.25.12 jsdom@26.1.0
node simulador/build-web.cjs
node simulador/test-web.cjs
node simulador/test-ui.cjs
```

El empaquetador genera `docs/index.html` con el motor y las dependencias integradas y copia los dos HTML de ROM en `docs/`. Repite la compilación al actualizar esas herramientas. Para publicar la web, configura GitHub Pages desde main y /docs.


## 1.7.38

El laboratorio usa Showdown Gen 9 con un adaptador de Reto. Sirve para repetir una situación y entender las decisiones; **no** ejecuta la ROM, su IA original ni sus scripts Expert. Los porcentajes de este laboratorio no son una medida de victorias contra la IA nativa.

## Empezar

Si el ZIP incluye la carpeta `motor`, ya trae las dependencias y las versiones de la IA. Solo necesitas Node. Si descargaste el código fuente, completa antes el apartado de preparación.

1. Con Node 22 o 24, abre **Abrir simulador.cmd** en Windows. En otros sistemas, desde la raíz: node simulador/servidor.cjs. Mantén abierta la terminal y, si no se abre el navegador, visita http://127.0.0.1:17357. Solo escucha en tu equipo.
2. Elige versión, semilla, líder y escenario. **Convencional** usa sets normales de Showdown. **Recombinado** reasigna movimientos y habilidades entre los doce miembros generados, conservando el resto del set; esto tensiona la cobertura desconocida, pero no copia las reglas de Boundless. Los equipos pegados no se recombinan. Puedes empezar con **Cargar caso de pivote**: Snorlax y Gengar permiten probar inmunidad, contracobertura y cambio de patrón. **Caso Cinta Elección** enfrenta a Garchomp con Corviknight para comparar el autobloqueo de Danza Espada y ver los PP de cada movimiento.
3. Selecciona una acción y anota tu hipótesis si quieres. El motor compromete la orden de la IA antes de recibir la tuya; cuando toca entrar después de un KO, lo muestra como fase separada. Puedes esperar al final para revelar las puntuaciones. Los PS y el daño estimado no son probabilidades. Las filas distinguen PP restantes, bloqueo del motor y requisitos. La tabla de depuración puede revelar PP, movimientos u objeto interno; el modo ciego la oculta.
4. Activa las puntuaciones o termina el combate y abre **Mismas condiciones**. Elige otra política. Solo se comparan las fases con la misma semilla, equipos y órdenes del jugador **hasta la primera diferencia**; luego no es una comparación de estado idéntico. Muestra qué vio el rival y cuándo se registró su orden. Un cambio voluntario no se mezcla con un relevo tras un KO.
5. **Guardar JSON** exporta semilla, líder, equipos, versión/huella del binario, decisiones, primera diferencia y tus notas. Los registros también se conservan en local/partidas. **Importar JSON de un caso** recupera su configuración; no ejecuta todas las jugadas de golpe. Los archivos contienen ambos equipos: si juegas a ciegas, no abras el JSON hasta acabar. No se envían automáticamente.

## Preparar desde el código fuente

Node 22 o 24, Python 3.10+ y Zig 0.17.1 en el PATH. Desde la raíz de un clon Git con historial:

    npm install --prefix local/real6 --ignore-scripts --no-audit --no-fund @pkmn/sim@0.11.3 @pkmn/randoms@0.11.3
    python nativo/evaluar-reto-1749.py prepare-wasm --tag referencias --variants 1.7.30 1.7.46 1.7.48 373
    python nativo/evaluar-reto-1750.py prepare-wasm --tag referencia --variants 1.7.49
    python nativo/evaluar-reto.py prepare-wasm --tag comparacion --variants 1.7.46 1.7.50 1.7.53 1.7.55
    python nativo/compilar-challenge.py --wasm
    node simulador/test.cjs
    node simulador/test-comparacion.cjs
    node simulador/test-disponibilidad.cjs
    node simulador/test-reglas.cjs
    node simulador/servidor.cjs

Con el último comando, Rescate aparece como primera opción y la 1.7.55 sigue disponible para comparar. La preparación de referencias requiere un clon Git con historial y commit base. Si el ZIP ya trae dependencias y binarios WASM, solo necesitas Node para jugar. Showdown resuelve las acciones; el adaptador estima daño, velocidades y prioridades públicas. Cuando se comparan políticas de Reto se desactiva el atajo JS de Campo de Hierba para que no elija en su nombre. El laboratorio no permite teracristalizar y no reproduce formas/mecánicas exclusivas de la ROM. Corta un empate a 120 turnos o 300 fases. Un fallback o una orden rechazada debe interpretarse aparte.

## Cómo contrastarlo con la IA real del juego

Usa melonDS y copias de la misma ROM base, semilla y guardado normal. Genera dos copias con idénticas opciones, una sin IA Reto y otra con IA Reto; comprueba que el combate empezó con los mismos equipos, habilidades, objetos y velocidades. Con **Continuar**, repite un combate fijo desde el mismo guardado y copia las órdenes de ambos lados turno a turno; detente en la primera diferencia. Si el entrenador vuelve a sortear Pokémon, prueba esa compatibilidad aparte. No uses estados rápidos de una versión anterior para migrar un guardado. Sin ROM y guardado reales, no puede afirmarse que una política gane más que la IA original.

## Una jugada, dos desenlaces

En **Una jugada, dos desenlaces**, elige un escenario y un expediente. Se conserva el estado y la secuencia de órdenes hasta la primera discrepancia entre la 1.7.53 y la 1.7.50. En la segunda rama se sustituye **solo esa orden** por la de la 1.7.50 y la 1.7.53 sigue jugando en ambas. Por eso el resultado de esta comparación puede diferir de reproducir dos partidas completas con versiones distintas.

El selector muestra las 93 inversiones de resultado de la muestra, tanto a favor como en contra. No son 93 casos elegidos a mano. Los totales también cuentan las partidas sin diferencias; se indican por separado las ramas que no se pudieron comparar. En cada ficha puedes consultar el registro, descargar el JSON y copiar el comando de reproducción. El comando ejecuta los dos lados de la semilla. El campo «intercambio» indica qué lado corresponde al ejemplo.

Para repetir el estudio completo, ejecuta desde la raíz en una terminal compatible con redirección UTF-8:

    node nativo/bifurcar-reto.cjs 448130000 120 normal reference 0 eval53-1.7.53.wasm eval53-1.7.50.wasm > normal.jsonl
    node nativo/bifurcar-reto.cjs 448130000 120 remix reference 0 eval53-1.7.53.wasm eval53-1.7.50.wasm > remix.jsonl
    python nativo/resumir-bifurcas.py normal.jsonl remix.jsonl --out resumen --study casos.json

El [informe de pruebas](../nativo/pruebas-showdown.md#1758) explica por qué los porcentajes del laboratorio no miden la dificultad exacta de tu partida.

## Caso Onda Trueno

En la pantalla inicial, abre **Casos y guía de comparación → Caso Onda Trueno**. Juega Salpicadura y muestra el diario tras resolver. El apartado Onda Trueno separa inmunidad por tipo, habilidad ya observada, supresión conocida e inversión de la velocidad estimada. Es una explicación posterior, no modifica los posibles movimientos ni muestra la orden pendiente. En Espacio Raro no extrapola el orden de un cálculo simple. El caso delimita lo que la política sabía antes y después de revelar Flexibilidad; no simula la ROM.
