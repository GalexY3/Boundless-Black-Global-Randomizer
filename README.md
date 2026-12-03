# Boundless Black Global Randomizer

Randomizador para **Boundless Black 2 v1.0.1**. Genera una ROM con tu semilla y tus ajustes desde el navegador.

[Descargar el randomizador 1.6.2](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/releases/download/v1.6.2/randomizador-1.6.2.zip) · [Ver publicaciones](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/releases) · [Historial de cambios](CHANGELOG.md)

## Empezar una partida

1. Descarga y descomprime el ZIP.
2. Abre `Randomizador-Boundless.html` en tu navegador y selecciona tu copia de **Boundless Black 2 v1.0.1**.
3. Elige la semilla y los ajustes, genera la ROM y abre el archivo `.nds` resultante en melonDS.

En **Reglas de la partida**, activa **Personalizar la probabilidad shiny** y escribe un denominador par entre 2 y 65.536. Si eliges 100, el juego usa 655 de sus 65.536 valores y la interfaz muestra aproximadamente 1 entre 100,05 por tirada. Desactiva la casilla para usar la probabilidad de la ROM base. El actualizador conserva la probabilidad de una ROM ya aleatorizada.

Para compartir una semilla, exporta los ajustes y pásale el archivo a tu amigo. Usad la misma versión del randomizador y la misma ROM de partida.

## Regalos ligados al guion

| Regalo | Comportamiento |
| --- | --- |
| Zorua de N en Ciudad Fayenza | Conserva la especie y los datos de N. El diálogo y la escena usan su identidad. |
| Deerling del laboratorio de la Ruta 6 | Conserva la especie y sus cuatro formas estacionales. |
| Pikachu Coqueta de Pokéstar Studios | Conserva la forma en la entrega al equipo y al PC. Se mantienen los trajes asociados y los Pikachu con gorra del PWT. |
| Premios de los líderes de Teselia | Las ocho MT se sortean al activar los objetos del mapa. El juego muestra el objeto que realmente se entrega. |
| Premios de los líderes de Johto | Las cinco MT también se sortean. Los otros tres premios y entregas de progreso como la Poción Secreta y la Regadera se conservan. |
| Premio de Kate en la Ruta 34 | Entra en el sorteo general de regalos de personajes. El premio sigue siendo de una unidad y la comprobación de espacio usa el objeto sorteado. |
| Regalos con instrucciones sobre un objeto concreto | Se conservan en los guiones revisados, como la Piedra Hoja de la Torre Bellsprout, las dos Lure Balls de la Ruta 32 y el premio por intercambiar la Escama Roja. |

Si ya tienes la MT sorteada de un líder, se aplica la misma sustitución que en el resto del mapa y recibes un objeto común. Al actualizar, el sorteo afecta a las entregas pendientes. Los indicadores de entrega y el contenido del guardado se conservan.

## Actualizar sin perder tu partida

1. Guarda desde el menú del juego y cierra melonDS. Conserva una copia de la ROM que estás jugando (`.nds`) y del guardado normal (`.sav`).
2. Descarga el ZIP nuevo y abre `actualizar.html`. Selecciona la ROM randomizada que ya estás jugando y conserva los ajustes de entrenadores si quieres mantenerlos. Descarga la copia actualizada.
3. Haz una copia del `.sav` con el mismo nombre que la ROM actualizada. Por ejemplo, para `MiPartida-v1.6.2.nds` usa `MiPartida-v1.6.2.sav`. Ponla junto a la ROM o en la carpeta de guardados que tengas configurada en melonDS. Usa el guardado normal en lugar de un estado rápido (`.ml1`).
4. Abre la ROM actualizada en melonDS, elige **Continuar** y comprueba tu equipo y el PC antes de guardar. Si algo falla, vuelve a abrir la ROM anterior con su guardado original.

Este procedimiento actualiza el randomizador sobre una base compatible. Pasar de una versión oficial de Boundless Black 2 a otra requiere comprobar la migración por separado.

## Parcheador de Windows

El proyecto `windows/` empaqueta el generador y el actualizador en un ejecutable. Funciona con archivos locales y usa el runtime de Microsoft Edge WebView2.

- **Generar una partida.** Selecciona tu copia de Boundless Black 2 v1.0.1, o pega la ruta completa, elige la semilla y exporta la ROM.
- **Actualizar una partida.** Cierra melonDS y selecciona la ROM randomizada que ya juegas. El parcheador detecta un `.sav` con el mismo nombre junto a ella. También puedes buscarlo si usas otra carpeta o desactivar la copia. Al exportar, elige un nombre nuevo. El ejecutable crea el nuevo par `.nds` y `.sav` sin sobrescribir los originales.
- **Instalar una versión nueva del parcheador.** Abre el nuevo ejecutable y vuelve a seleccionar la ROM que estás jugando. El actualizador integrado aplica las migraciones que incluye esa versión. En melonDS puedes abrir la ROM nueva y elegir **Continuar**.

Para compilar el ejecutable de Windows x64, instala el SDK de .NET 8 y ejecuta desde la raíz:

```powershell
dotnet publish windows/BoundlessRandomizer.csproj -c Release -o dist/windows-x64
```

El resultado es `dist/windows-x64/BoundlessRandomizer.exe`.

## Qué cambia en cada encuentro

| Ajuste | Cómo funciona en 1.6.2 |
| --- | --- |
| Salvajes y entrenadores | El modo por medallas sortea el equipo o la especie al iniciar el combate. Los modos de reparto fijo hacen el sorteo al generar la ROM. |
| Habilidades, ataques por nivel y compatibilidad de MT | Si activas estos ajustes, cada especie o forma recibe su reparto al generar la ROM. Sus ejemplares comparten ese reparto. |
| Objetos del mapa | El reparto fijo se decide al generar la ROM. **Sortear los objetos del mapa al recogerlos** calcula el premio de las recogidas ordinarias compatibles al interactuar. |

El modo dinámico decide **cuándo** se sortea. El modo por ejemplar decide **qué Pokémon comparten el resultado**. Un salvaje puede salir de un encuentro dinámico y tener las mismas ranuras de habilidad que otro ejemplar de su especie.

## Tres habilidades por forma

Activa **Dos habilidades normales y una oculta por forma** en la pestaña **Combate** al generar la ROM. Cada forma con ficha propia recibe tres habilidades distintas. Los repertorios de las formas de una especie se sortean por separado y reservan las habilidades de guion de cada ficha. Puedes activar la casilla con o sin el sorteo general de habilidades.

En las Megas y otras transformaciones, cada ranura de origen se empareja con la misma ranura de destino. Por ejemplo, si tu Charizard tiene su segunda habilidad normal, Mega-Charizard usará la segunda de su propia ficha. Cada Mega tiene sus propias parejas. El informe de la semilla las muestra y la Pokédex indica las tres habilidades de cada Mega.

## Grutas ocultas

**Sortear los Pokémon de las grutas ocultas** cambia las especies que pueden aparecer en las 20 grutas. La especie depende de la semilla y del hueco y grupo que el juego guarda para esa gruta. Reentrar o reintentar el mismo encuentro conserva la especie. Los niveles, los objetos y las reglas de reaparición se mantienen.

En Nuzlocke, **Llevar un registro de captura propio por gruta oculta** separa la captura de cada gruta de la de la ruta exterior. Puedes combinarla con el registro independiente de estáticos. La pantalla inferior y el radar del Holomisor usan el registro de la gruta mientras estás dentro.

## Movimientos por ejemplar

En **Combate**, elige **Sortear por ejemplar** en el selector de movimientos. La semilla y la identidad guardada del Pokémon determinan los movimientos que le tocan. Los ataques iniciales, la subida de nivel y el Recordador consultan el mismo reparto. Cada evolución usa sus niveles de aprendizaje y conserva los movimientos que el Pokémon ya conocía. Los movimientos requeridos por guiones o evoluciones conservan sus entradas.

## Pokédex desde el equipo

Activa **Abrir la Pokédex desde el menú del equipo**. Al seleccionar un Pokémon del equipo aparece **Ver en la Pokédex**, que abre la ficha de su forma. **B** vuelve al mismo Pokémon.

## Filtros de objetos

Los objetos reutilizables incluyen Repartir Exp., Huevo Suerte, Restos, los objetos Elegidos y los que Boundless devuelve después del combate, como Banda Focus, Globo Helio y Seguro Debilidad. Las recogidas compatibles cambian de sitio conservando las cantidades originales del mapa. Los regalos reutilizables y los surtidos que ya los venden mantienen sus fuentes. Ni el sorteo común ni los reemplazos de MT repetidas generan copias adicionales. Las megapiedras y las MT conservan sus propias reglas.

Las gemas, las bayas y los objetos que se gastan al evolucionar siguen en el sorteo normal y pueden repetirse. Al generar, puedes excluir Repartir Exp. o los objetos X, Directo y Protección X por separado. Los filtros se aplican al surtido normal de las tiendas, a las recogidas visibles y ocultas y a los regalos compatibles. El intercambio de la Escama Roja por Repartir Exp. conserva su recompensa original. Los archivos de ajustes anteriores cargan con las dos casillas desactivadas.

Al actualizar, los premios ya asignados y el inventario del jugador se conservan. Se retiran los objetos reutilizables de la lista de posibles sustituciones de MT repetidas. Los nuevos sorteos de regalos respetan el filtro de objetos X guardado en la ROM.
## Sorteo al recoger

En **Objetos y MT**, activa el sorteo de objetos del mapa y marca **Sortear los objetos del mapa al recogerlos**. Las recogidas ordinarias compatibles, visibles y ocultas, calculan el premio al interactuar. La misma semilla y ubicación dan el mismo objeto al recargar o reintentar con la bolsa llena. Los filtros y las cantidades originales se aplican también en este modo.

Las MT, las megapiedras, los objetos reutilizables, los regalos de personajes y las entregas protegidas siguen sus reglas habituales. Las recogidas ocultas que reaparecen conservan su premio por ubicación. Los ajustes antiguos cargan en modo fijo. El actualizador conserva el modo y el catálogo de una ROM ya generada.

## Evaluación del sorteo dinámico de objetos

La [tarea #12](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/issues/12) evalúa un modo opcional en **Objetos y MT** para calcular el premio al recogerlo. El reparto fijo seguiría siendo el modo de los ajustes anteriores. Se propone empezar en la 1.0.1 por los objetos visibles y ocultos de una sola recogida con ubicación inequívoca.

| Guiones verificados en la ROM limpia 1.0.1 | Visibles | Ocultos |
| --- | ---: | ---: |
| Entradas reconocidas por el generador | 400 | 213 |
| Entradas con una única ubicación identificada | 367 | 212 |
| Candidatos ordinarios con una única ubicación | 241 | 191 |

Los 432 candidatos son un máximo previo a la asignación fija de MT y a los filtros de la partida. Las 27 entradas visibles con varias ubicaciones y las 7 entradas sin ubicación verificada quedan fuera del primer alcance. Los regalos de personajes, los objetos de historia y los premios con un reparto limitado, como reutilizables y megapiedras, conservan su circuito actual. Los objetos que una opción retira de esas fuentes siguen sujetos a su filtro.

### Cuándo se fija un premio

1. Al generar la ROM, guardar una versión del algoritmo, la semilla, el catálogo filtrado y un identificador estable por fuente. Para los objetos del mapa, validar el identificador con el tipo, el mapa y la entidad o el evento. Al actualizar, conservar el catálogo y su orden para que una versión nueva produzca el mismo premio.
2. En la primera interacción elegible, calcular el objeto a partir de la semilla y el identificador, usando `ordinaryRewardPool` y la política actual de excluir el objeto original cuando hay alternativas. No usar el RNG global ni las posiciones de los guiones como identidad persistente. El mismo cálculo reproduce el resultado tras reentrar o recargar, incluso si la bolsa estaba llena.
3. Pasar la cantidad original y el objeto elegido por las comprobaciones normales de entrega. Solo una entrega exitosa marca la recogida como usada. Una bolsa llena deja la fuente disponible y el mismo objeto pendiente.

Para las **MT**, la primera versión conservaría las asignaciones fijas de campo y gimnasio. Si más adelante se incluye su sustitución en el modo dinámico, debe reutilizar las comprobaciones de posesión y los filtros de la opción de MT repetidas. La elección final entre la MT y su reemplazo depende del inventario. Por eso, una fuente dinámica de MT necesitaría guardar el premio pendiente antes de comprobar el espacio de la bolsa. Si el jugador guarda después de un intento fallido, el premio debe quedar registrado en la misma copia del guardado que el inventario y los indicadores de recogida. No se debe consumir ni reasignar por un intento fallido.

En una **fuente repetible** con un reinicio de ciclo identificado, el primer intento válido usaría el identificador de la fuente y el número de entregas confirmadas. El contador solo avanzaría al entregar el premio y el siguiente sorteo solo estaría disponible cuando el juego reactive la fuente. Reentrar, cerrar el diálogo o encontrar la bolsa llena no inicia un sorteo nuevo. Las papeleras y los regalos recurrentes requieren verificar por separado ese reinicio y su persistencia. El registro Nuzlocke de Cháchara ya tiene uso propio. Cualquier estado nuevo debe utilizar almacenamiento independiente y versionado.

### Qué se comprobó

El prototipo offline usó los datos de la ROM limpia y el catálogo del generador. El catálogo ordinario tuvo 282 candidatos sin filtros opcionales y 226 con todos ellos activados. Recorrer las fuentes en orden inverso y simular intentos fallidos devolvió los mismos premios para la misma semilla y el mismo identificador. La primera implementación conserva el ciclo de aparición original y mantiene estable el premio de los objetos ocultos recurrentes. El sorteo distinto en cada ciclo y los premios pendientes que dependan del inventario necesitarían guardar estado adicional.

## Ajustes y capturas estáticas

El generador agrupa los ajustes en cuatro pestañas de Pokémon, Combate, Objetos y MT, y Reglas. Cambiar de pestaña conserva las selecciones. Los perfiles sirven como punto de partida y el archivo de ajustes guarda las opciones de la partida.

En **Reglas**, las capturas estáticas independientes tienen su propia casilla. Requieren Nuzlocke y funcionan aunque se dejen las especies estáticas originales. El primer encuentro elegible consume el registro del evento al iniciar el combate, incluso si huyes o debilitas al Pokémon. Las excepciones de shiny y de familias ya capturadas siguen la regla Nuzlocke existente. Las capturas de rescate siguen usándose en los encuentros ordinarios.

Hay 129 registros para 139 llamadas de combate en la ROM 1.0.1. Las variantes del mismo evento comparten una oportunidad, incluida la sala de Heatran en los dos mapas. Los Foongus y Amoonguss que imitan objetos conservan el registro de zona porque comparten un guion con nivel variable y sin una identidad propia por ejemplar en la llamada. Los regalos, los errantes, las grutas y las escenas que impiden usar Poké Balls siguen sus reglas habituales.

La opción se elige al generar la ROM. El actualizador puede conservarla en una ROM que ya la tenga. El aviso del mapa y el radar del Holomisor muestran la captura ordinaria de la zona. La marca de batalla refleja la elegibilidad del encuentro actual.

Puedes elegir por separado las evoluciones en solitario, la última etapa evolutiva desde nivel 50, el veto de movimientos fulminantes, la sustitución de MT repetidas y el uso de Caramelos Raros en tandas. Desactivar la sustitución de MT no desactiva el sorteo de MT de gimnasio. Los perfiles y los archivos de ajustes anteriores mantienen sus valores históricos. El actualizador conserva estas cinco elecciones en las ROM que ya las guardan.

## Registro de captura de Montaña Reversia

En Boundless Black 2 v1.0.1, el exterior y las salas de la cueva usan el mismo registro Nuzlocke `132`, aunque cada mapa tenga su propia tabla de encuentros. Consumir una captura normal en el exterior también gasta la de la cueva. La puerta de la Casa Extraña y la salida a Pueblo Arenisca cruzan a registros propios.

| Área | Mapas de la ROM | Tablas de encuentros | Captura normal propuesta |
| --- | --- | --- | --- |
| Sendero exterior desde Pueblo Chamota | `461` | `48` | Una oportunidad al aire libre. Se conserva el registro `132` para el exterior. |
| Cueva de Negro 2 | `531–536` | `49–54` | Una sola oportunidad interior entre todas las salas. |
| Variante de Blanco 2 incluida en los datos | `537–542` | `55–60` | La misma oportunidad interior si se accede a esa variante. |
| Casa Extraña y Pueblo Arenisca | Entrada de la casa `462` y pueblo `412` | `61` y `132`, respectivamente | Conservan sus registros propios `133` y `42`. |

La cueva empieza al cruzar una puerta desde el mapa exterior `461` hacia `531` o `535` (variante alternativa `537` o `541`). Los mapas `536` y `542` conectan la cueva con Pueblo Arenisca y cuentan como interior hasta cruzar la salida. Los salvajes de la sala de Heatran (`534` o `540`) también cuentan como interior. La regla de captura del combate estático de Heatran se trata en la [tarea #9](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/issues/9).

Si se adopta la separación, el registro interior necesita una clave propia y libre en el guardado. Para migrar se leería el bit compartido `132` una sola vez. Si estaba gastado, ambos registros quedarían gastados, porque el guardado antiguo no indica dónde se consumió la oportunidad. Si estaba libre, ambos quedarían disponibles. Un indicador de migración impediría que una actualización posterior copiara de nuevo ese estado. El registro de combate, la Poké Ball, el aviso de campo y el radar del Holomisor tendrían que resolver la misma clave sin cambiar el nombre mostrado del mapa.

La auditoría se hizo con la ROM 1.0.1 y una copia randomizada, comparando los mapas, las puertas y las tablas de encuentros. La [tarea #8](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/issues/8) documenta la propuesta. El juego sigue usando el registro compartido.

## NPC de cambio de forma

Activa **Añadir un NPC de cambio de forma para Rotom y Deoxys** en la pestaña **Pokémon**, dentro de **Iniciales y encuentros especiales**, al generar la ROM. El NPC aparece en la planta baja del Centro Pokémon de Ciudad Engobe. Funciona con o sin la Criapokémon de los Huevos de medalla. El actualizador conserva la elección de la ROM que recibe.

- **Rotom.** Visita Ciudad Caolín y lleva a Rotom en el equipo. El NPC abre la selección original de electrodomésticos, con sus movimientos especiales, confirmaciones y vuelta a la forma base.
- **Deoxys.** Visita Ciudad Esmalte y lleva a Deoxys en el equipo. El NPC reproduce el efecto del meteorito. Cada cambio avanza en el ciclo Normal, Ataque, Defensa y Velocidad.

La aparición temprana de estas especies con el randomizador no adelanta el acceso. Los eventos originales también se pueden usar en el centro comercial de la Ruta 9 y en el museo de Ciudad Esmalte. La [tarea #6](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/issues/6) documenta la evaluación de otras formas.

| Especie o grupo | Qué se comprobó en la 1.0.1 | Mecanismo |
| --- | --- | --- |
| **Shaymin, Giratina y las formas Tótem de Tornadus, Thundurus y Landorus** | La ROM contiene sus fichas alternativas y los premios de la Gracídea, la Griseosfera y el Espejo Veraz. El sorteo ordinario protege esos objetos. | Mantener sus mecanismos nativos. Gracídea y Espejo Veraz exigen el objeto y sus condiciones originales. Giratina conserva la relación entre forma y objeto equipado. |
| **Kyurem, Necrozma y Calyrex** | Hay fichas para las fusiones. La ROM también contiene las Riendas Unión como entrega protegida. | Mantener las fusiones en sus propias herramientas. Exigen el segundo ejemplar correcto y su recuperación al separar, además del objeto o evento correspondiente. |
| **Variantes de captura o evolución** | Las tablas salvajes incluyen las dos variantes de Wooper y las cuatro de Oricorio. Los datos personales de Lycanroc también contienen la forma Crepuscular. | Mantener las variantes ligadas a captura, evolución, sexo o temporada con su vía de obtención. Evaluar por separado cualquier especie que tenga un objeto oficial de cambio, como los Néctares de Oricorio. |
| **Formas de combate y formas sin ruta verificada** | La tabla de transformaciones del randomizador contiene 135 entradas. También existen formas temporales fuera de esa tabla, como Meloetta Danza y Aegislash Filo. Furfrou tiene una sola entrada de forma en la 1.0.1. | Excluir Megas, Gigantamax y otras formas temporales. Antes de admitir una forma persistente, verificar su ficha, su procedimiento de cambio y cómo se guarda. |

Se verificaron los bloques de la ROM limpia 1.0.1 y se cotejaron las fichas, las tablas de encuentros y las referencias de los dos objetos de mapa. Para la semántica de los comandos se consultó la [decompilación de Pokémon Black 2 y White 2](https://github.com/fuddlesworth/pokebw2/blob/main/src/field/script/script_command_pokemon.c). Para contrastar la función de los objetos de forma se consultó la [guía de Boundless Black 2](https://magickappy.github.io/boundless-black-2/docs/).

## Desarrollo sobre la base 1.0.1

La rama [base-1.0.1](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/tree/base-1.0.1) parte de la versión oficial que utiliza la publicación actual. Para esa rama están pendientes el [sorteo configurable de movimientos por nivel por ejemplar](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/issues/15) y la [incorporación de correcciones oficiales seleccionadas](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/issues/16). Las habilidades y la compatibilidad de MT seguirán compartiéndose por especie o forma cuando se activen sus respectivos sorteos. Así, la Pokédex puede mostrar las habilidades normales y la oculta de cada ficha.

## Colaborar desde Codex

1. Acepta la invitación de GitHub con tu propia cuenta.
2. Clona el repositorio y abre la carpeta `Boundless-Black-Global-Randomizer` como proyecto en Codex.

   ```sh
   git clone https://github.com/GalexY3/Boundless-Black-Global-Randomizer.git
   ```

3. Consulta el [tablón de tareas](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/issues/1) y asígnate la issue antes de crear tu rama. Edita el HTML, ábrelo en el navegador y prueba con una copia de tu ROM. Git ignora la carpeta `local/`, donde puedes guardar tus archivos de prueba.
4. Sube la rama con tu cuenta de GitHub. Para una tarea de la 1.0.1, abre el pull request contra `base-1.0.1` y enlaza su issue. Para cambios dirigidos a `main`, puedes usar `Closes #N` para cerrar la issue al integrar el cambio.

| Archivo | Para qué sirve |
| --- | --- |
| `Randomizador-Boundless.html` | Generar una ROM con semilla y ajustes |
| `actualizar.html` | Aplicar cambios a una ROM ya randomizada |
| `arranque.html`, `reparar.html`, `diagnostico.html` | Herramientas de arranque, reparación y diagnóstico |
| `nativo/` | Código ARM del radar de captura, sus indicadores y las megas de entrenadores |

Para editar el radar del Holomisor, ejecuta `python nativo/compilar-radar.py` con las herramientas de LLVM accesibles desde la terminal. El script integra el radar en ambos HTML principales. `AGENTS.md` recoge las indicaciones del proyecto para Codex.
