# Historial de cambios

Cambios del randomizador para Boundless Black 2. La última versión pública se puede descargar desde [Releases](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/releases/tag/v1.6.2).

## Probados en la ROM de trabajo · pendientes de incorporar al ZIP

- **Pokéstar Studios.** Los Pokémon de alquiler de las películas conservan sus habilidades y EV de guion para que las escenas se puedan resolver como estaban diseñadas.
- **Regalos del público de Pokéstar.** Se sortean al recibirlos, con el mismo conjunto de objetos y filtros que los objetos del suelo. Se mantiene la cantidad del regalo y se evita repetir el último objeto del mismo admirador.
- **MT repetidas.** Si un objeto del suelo, un objeto oculto o un regalo iba a dar una MT que ya tienes, el juego elige otra entre las que te faltan. El sorteo consulta el bolsillo ampliado, que admite las 119 MT y las 7 MO. Cuando ya tienes las 119 MT, recibes un objeto del sorteo de campo.

## 1.6.2

- **Indicadores de captura Nuzlocke.** En combate, la Poké Ball junto al nombre del Pokémon salvaje se pone verde si cuenta como captura válida y dorada si es un shiny que puedes capturar. La marca roja indica que la especie figura como capturada en la Pokédex.
- **Aviso de zona en la pantalla inferior.** Verde si queda una captura normal o de rescate y gris si la zona está gastada. Funciona con el C-Gear activado y desactivado.

## 1.6.1

- Al aleatorizar entrenadores, los puestos que originalmente tenían una megaevolución reciben otro Pokémon capaz de megaevolucionar con su megapiedra. La IA activa la megaevolución en combate. Se aplican los filtros y los límites por medallas. Si no queda otra opción válida, se conserva la mega original.
- El actualizador puede añadir esta regla a partidas con equipos que se sortean al entrar en combate.

## 1.6.0

- La semilla fija los tres iniciales de Bel y su orden al generar la ROM. El informe muestra las tres opciones. El actualizador conserva los iniciales de las partidas anteriores.

## 1.5.9

- **Radar Nuzlocke en el Holomisor.** Muestra si queda una captura en el lugar, cuántas capturas de rescate quedan tras un wipe y si aún falta completar el tutorial de Bel.

## 1.5.8

- Corregido el bloqueo al abrir la ficha de un Pokémon para sustituir un movimiento, incluido el Recordador de Movimientos.

## 1.5.7

- En combate, mantén **Y** sobre un ataque para consultar su descripción, tipo, potencia y precisión. Mantén **R** para ver los tipos actuales junto a las barras de PS.
- Se amplió el sorteo de regalos de personajes. Se conservan las cantidades, las condiciones de entrega, los objetos clave, las MO, los regalos de historia y las diez Poké Balls iniciales de Bel.

## 1.5.6

- La Criapokémon reconoce las medallas ya ganadas. Los huevos pendientes se pueden recoger más adelante cuando haya sitio en el equipo.

## 1.5.5

- Se sustituyen Guillotina, Perforador, Fisura y Frío Polar, incluidos los que ya conocían tus Pokémon. Metrónomo también los excluye.

## 1.5.4 y 1.5.3

- **Pokédex.** En la ficha de una especie capturada, **L** muestra la primera habilidad, **R** la segunda y **L + R** la oculta. **START** vuelve a la lista y **SELECT** muestra el texto original.
- **Pokévial.** Recupera los PS, los PP y el estado de los integrantes del equipo que siguen en pie. Empieza con una carga, gana otra por medalla y se recarga al curar en un Centro Pokémon. El vial vacío permanece en Objetos clave.
- El sorteo de objetos del mapa incorpora MT. Las MO pueden sustituirse al aprender otro movimiento.

## 1.5.2 a 1.5.0

- Bel vuelve a mostrar los tres iniciales en el maletín. La selección usa especies de primera etapa con dos evoluciones. Desde la 1.6.0, la semilla fija las opciones.
- Desde el nivel 50, los Pokémon de encuentros, rivales y regalos se llevan a la última evolución de su familia.
- Se añadieron alternativas para evoluciones por intercambio y otros métodos que interferían con el randomizador. Entre ellas, nivel 37 para intercambios sin objeto, subir de nivel con el objeto para intercambios equipados y Piedra Día para Sylveon.
- Corregido un fallo que dejaba el juego en blanco antes del título. Las ROM afectadas se pueden reparar mediante el HTML incluido.

## 1.4.8 a 1.4.4

- Las 17 tablas de Arceus entran en el sorteo de objetos y se pueden equipar para potenciar movimientos de su tipo. Los demás objetos propios de legendarios y singulares se excluyen.
- La Banda Focus regresa al portador al acabar el combate. Las gemas se gastan al potenciar un ataque. Se retiraron los objetos de entrenamiento de EV.
- Se ampliaron los mostradores especiales de los Centros Pokémon, conservando su surtido local. Venden Caramelos Raros a 1 ₽ y Cápsulas y Parches Habilidad a 15.000 ₽. La opción de Balls baratas fija en 1 ₽ las que se venden por dinero.
- **Rescate tras un wipe total.** Cuando el equipo y las cajas se quedan sin combatientes, se recupera uno y se habilitan cinco capturas normales. Solo cuentan las capturas conseguidas. La excepción shiny sigue activa y se pierde el siguiente huevo de medalla.

## 1.4.3 a 1.4.1

- Se incorporaron sorteos de equipos rivales y encuentros salvajes por número de medallas, con ajustes independientes. También se pueden sortear los objetos equipados de los rivales y ganar un huevo de primera etapa por medalla.
- Las bajas permanentes y la captura por lugar empiezan después del tutorial de Bel en la Ruta 19. Puedes huir de duplicados de la misma familia sin gastar la captura. Huir de una especie nueva o debilitarla gasta la oportunidad. Los shiny tienen su propia excepción.
- La Pokédex muestra las habilidades de cada forma en la ROM y abre la lista nacional si aún no has visto especies regionales. Se corrigió el bloqueo al pulsar **SELECT** con la lista de hábitats vacía.

## Funciones de partida documentadas en las primeras versiones

- La semilla y el JSON de ajustes permiten reproducir los cambios fijados al generar la ROM. Los encuentros y equipos que se sortean en combate se resuelven durante la partida.
- El randomizador admite encuentros salvajes por zona, globales o por puesto, además de regalos, combates fijos e intercambios compatibles.
- Se pueden sortear las habilidades normales y ocultas, incluidas las de Mega y Gigamax. Hay filtros separados para habilidades negativas, poco útiles o demasiado fuertes.
- El aprendizaje por nivel se puede mezclar, sortear por completo o sortear con preferencia por el tipo. Las 119 MT entran en el sorteo de compatibilidad y las siete MO se conservan.
- El sorteo de objetos cubre objetos visibles, ocultos y regalos, con filtros para curativos, cartas y megapiedras. El modo sin EV elimina la obtención y asignación de EV.
