# Boundless Black Global Randomizer

[English guide](README.md)

Genera una ROM de **Boundless Black 2 v1.0.1** con tu semilla y tus reglas. El generador y el actualizador funcionan en el navegador con archivos locales.

- [Descargar el ZIP actual de `main`](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/archive/refs/heads/main.zip). Descomprime la carpeta y abre el HTML que corresponda. El generador y el actualizador no requieren instalación.
- [Historial de cambios y versiones](CHANGELOG.md).

## 1.7.59 · Ruta 14, recompensas e IA Reto experimental

El sorteo de campo y regalos excluye medicinas, repelentes y objetos de huida. La Ruta 14 incluye la megapiedra del evento local. Al actualizar, los catálogos por partida conservan los índices y pueden afectar a tiendas compartidas. En Challenge se ajustan Onda Trueno y los movimientos de apoyo. Las dos series de validación empataron en 863 victorias de 2.200 por versión. [Pruebas, compatibilidad y límites](AVENTURA.md).

## 1.7.58 · IA Reto: Rescate

En individuales, Rescate puede recuperar un cambio voluntario que la IA iba a vetar, tras evaluar las trampas, los PS que quedarían al entrar y los ataques que el rival ya ha mostrado. Respeta las jugadas urgentes, no cambia los relevos forzosos y conserva el historial de 16 acciones. Reto sigue siendo opcional y está desactivado en los cuatro perfiles.

- **Partida en curso:** haz copias de la ROM y del guardado normal. Abre el nuevo [actualizador](actualizar.html), carga las dos copias y conserva las reglas. Mantén el mismo nombre base en ambos archivos y elige **Continuar** en melonDS, no un estado rápido anterior.
- **Resultados:** en 69.120 combates de Showdown, Rescate obtuvo **+0,12 puntos porcentuales** frente a la 1.7.55 (IC del 95 %: −0,14 a +0,38) y **−0,03** frente al prototipo privado (−0,10 a +0,05). No se demostró superioridad en ninguna comparación. No mide victorias frente a la IA original ni latencia en una DS física. [Método, comprobaciones y binario exacto](nativo/pruebas-showdown.md#1758).

## 1.7.55 · Más precisión al evaluar un cambio

En individuales, **IA Reto** revisa los ataques utilizables al elegir un relevo tras un KO. También puede vetar un cambio defensivo propuesto si el Pokémon que entra no sobrevive o no consigue amenazar al rival. Valora los ataques que ha observado, no las ranuras ocultas del rival. Este ajuste no cambia el evaluador de dobles.

- **Partida en curso:** guarda copias de la ROM y del guardado normal. Ábrelas en `actualizar.html` y conserva las reglas. Usa el mismo nombre base para ambos archivos y elige **Continuar** en melonDS. No cargues un estado rápido de una versión anterior.
- **Partida nueva:** activa Reto en `Randomizador-Boundless.html` si lo quieres. Sigue desactivado en los cuatro perfiles.
- **Resultados:** +1,82 puntos porcentuales frente a 1.7.53 en la primera prueba de Showdown y +0,14 en la réplica, que no confirmó una ventaja. [Pruebas y límites](nativo/pruebas-showdown.md#1755).

## 1.7.53 · A quién sacar tras una baja

En individuales, la **IA Reto** calcula cuántos PS le quedarán al relevo después de las trampas y qué ataques ha enseñado el rival. Por ejemplo, si el rival ya ha usado un ataque de prioridad, ser más rápido puede no bastar para rematarlo. Tener un ataque de prioridad débil tampoco garantiza un KO. La IA tiene en cuenta los empates de velocidad y procura conservar una resistencia única para más adelante.

- **Si ya tienes partida:** haz una copia de la ROM y del guardado normal. Abre `actualizar.html`, carga ambas copias y conserva las reglas. Si ya tenías Reto, el actualizador lo reconoce. Deja el archivo `.nds` y el `.sav` con el mismo nombre base y elige **Continuar** en melonDS. No cargues un estado del emulador anterior al parche.
- **Si empiezas de cero:** abre `Randomizador-Boundless.html` y activa la IA Reto. Sigue desactivada por defecto en los cuatro perfiles.
- **Si quieres comparar decisiones:** abre la [guía del laboratorio](simulador/README.md). El ZIP del código fuente requiere preparar el simulador; los HTML funcionan por sí solos.

La 1.7.53 ganó el 52,31 % de 4.800 duelos directos contra la 1.7.50 en Showdown. Frente a tres rivales distintos obtuvo el 56,28 %, frente al 56,12 % de la 1.7.50 y el 53,90 % de la 1.7.46. En esta última prueba la diferencia con la 1.7.50 no es concluyente. [Método, resultados y límites](nativo/pruebas-showdown.md#1753).

## 1.7.47

[Descargar el laboratorio web 6 contra 6](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/raw/refs/heads/main/docs/index.html). Abre el HTML en el navegador sin instalar Node ni cargar una ROM. Randomlocke es opcional y conserva objetos y niveles. Al terminar puedes revisar el registro y compartirlo en una incidencia pública de GitHub con tus notas y valoraciones. El randomizador y el actualizador incluyen el enlace al laboratorio.

## 1.7.46

En individuales, Reto valora dormir al rival cuando es más rápido y sus ataques directos hacen poco daño. No bonifica Somnífero ni Espora contra tipos Planta. El simulador descarta Poltergeist tras observar la pérdida del objeto rival.

## 1.7.45

En individuales, Reto valora abrir con Trampa Rocas cuando es más rápido, estima poco daño directo y no detecta peligro inmediato. Respeta las rocas ya puestas y los remates disponibles.

## 1.7.44

En individuales, Reto evita quedar bloqueado por un objeto Elección en Sorpresa o Escaramuza si no prevé un KO. También limita los cambios voluntarios consecutivos y el regreso inmediato al Pokémon anterior.

## 1.7.43

En individuales, si la IA es más rápida, resiste la cobertura estimada y quedan movimientos rivales por revelar, al evaluar rutas de dos o tres golpes reserva al menos la mitad de sus PS máximos por intercambio expuesto. Es una estimación de riesgo que no altera el daño real ni la memoria de movimientos.

## 1.7.42

En Reto, tras ver dos movimientos distintos, al menos uno ofensivo, la IA estima la cobertura rival por los ataques observados. Al elegir un relevo valora más la velocidad si también puede amenazar al rival.

## 1.7.41

Reto evalúa los niveles actuales de Ataque, Defensa, Ataque Especial, Defensa Especial y Velocidad. Tras observar cuatro movimientos deja de suponer que el rival ataca con sus tipos en la estimación de cobertura.

## 1.7.40

En individuales, Reto valora cambiar desde el primer aumento ofensivo rival y favorece relevos capaces de atacar por la defensa que menos ha subido.

## 1.7.39

En individuales, Reto exige más PS y margen de supervivencia para potenciarse. Conserva la prioridad para infligir daño antes de caer.

## 1.7.38

Reto descarta Sorpresa y Escaramuza fuera del turno de entrada y exige un tipo compartido para Sincrorruido. Conserva lo revelado durante el combate, aprende patrones de Protección y evalúa respuestas a dos turnos.

## 1.7.37

Tras un aumento de Ataque o Ataque Especial, la IA de Reto consulta toda la tabla de movimientos de la ROM para detectar prioridades dañinas plausibles. La especie no limita la búsqueda. Si el rival ha mostrado sus cuatro ataques, solo considera los revelados.

## 1.7.36

En individuales de Reto, la IA compara prioridades antes de dar un KO por seguro. Frente a un rival potenciado puede buscar una resistencia a una prioridad física plausible, incluso con ataques aleatorios.

## 1.7.35

En individuales, la IA de Reto prioriza los remates cuando es más rápida y aprovecha más ocasiones para potenciarse. El actualizador migra automáticamente las instalaciones existentes. En el [laboratorio local](simulador/README.md) puedes jugar 6 contra 6, anotar predicciones y evaluar las decisiones de la IA. [Resultados y límites de la prueba](nativo/pruebas-showdown.md).

## 1.7.34

En individuales de Reto, la IA distingue un remate inmediato de un ataque de carga. Reconoce Hierba Única salvo con Caída Libre y favorece golpes fiables sin retroceso si también rematan. La evaluación de carga todavía no detecta el sol. Las instalaciones de IA competitiva se actualizan automáticamente. [Pruebas de Showdown](nativo/pruebas-showdown.md).

## 1.7.33

La IA competitiva de individuales separa el daño inmediato de la planificación a dos turnos. Valora mejor ataques potentes y con retroceso, Desarme, prioridad, control de velocidad y pantallas. Se instala con la opción de Reto y se actualiza automáticamente en las ROM que ya la tienen. [Pruebas de Showdown](nativo/pruebas-showdown.md).

## 1.7.32

En individuales de Reto, la IA ahora valora los ataques con PP de cada reserva antes de cambiar. Tiene en cuenta las inmunidades conocidas, la velocidad y los PS tras las trampas. Evita volver enseguida al mismo Pokémon ante una amenaza neutra. Se aplica al actualizar una ROM que ya tenga la IA competitiva. [Pruebas 6v6](nativo/pruebas-showdown.md).

## 1.7.31

En individuales, la IA de Reto trata la entrada de un rival tras un cambio como posible cobertura peligrosa si el anterior sigue vivo. Evita potenciarse a ciegas y valora las amenazas reveladas sin consultar los movimientos ocultos. El actualizador migra automáticamente la IA instalada. [Prueba 6 contra 6 con el motor de Showdown](nativo/pruebas-showdown.md).

## 1.7.30

En individuales, Reto prefiere un remate normal fiable si tiene ventaja de velocidad, suficientes PS y el rival no ha revelado prioridad. Reduce los golpes rápidos débiles ante amenazas estimadas y adapta el momento de potenciarse a la velocidad. El actualizador migra automáticamente la IA instalada. [Simulaciones 6 contra 6 con rival mixto](nativo/pruebas-6v6.md).

## 1.7.29

En individuales, la IA de Reto estima la presión de ambos tipos visibles y de los movimientos revelados. Busca relevos que resistan y puedan contraatacar, reserva a los más rápidos para el final y valora potenciarse ante posibles cambios. Usa prioridad con más frecuencia si estima que puede caer antes de actuar. El actualizador migra automáticamente la IA instalada. [Comparación 6 contra 6](nativo/pruebas-6v6.md).

## 1.7.28

En individuales, Reto recuerda cambios defensivos hasta 32 turnos, considera una primera lectura con cobertura y usa menos prioridad cuando no remata. Valora retirar a un atacante debilitado por bajadas de estadísticas, responder a mejoras del rival y elegir un relevo rápido con cobertura. La IA de Reto instalada se actualiza automáticamente. [Pruebas de individuales 6 contra 6](nativo/pruebas-6v6.md).

## 1.7.24

La IA de Reto valora cambiar si le resisten todos los ataques y ordena los relevos disponibles según los ataques revelados. Si anticipa un cambio y el jugador se queda, favorece el ataque directo en la próxima lectura. Penaliza Puño Certero ante ataques y Golpe Fantasma ante inmunidades. El actualizador migra automáticamente la IA de Reto ya instalada.

## 1.7.23

Corrige el bloqueo al cargar la IA de Reto. El actualizador repara automáticamente las ROM afectadas de la 1.7.22. Continúa desde el guardado normal y evita los estados antiguos del emulador.

## 1.7.22

- **IA competitiva de Challenge.** En individuales y dobles, recuerda hasta 16 acciones consecutivas por enfrentamiento, busca ciclos de hasta seis turnos y ajusta la confianza según sus aciertos, errores y los PS de ambos Pokémon. Aprende durante el combate y descarta la memoria al terminar. Las ROM con esta IA de la 1.7.20 o 1.7.21 se actualizan automáticamente.
- **Cambios.** Ante una Protección, recuperación o mejora prevista puede aprovechar para sacar una reserva con cobertura supereficaz. Considera los ataques vistos, la presión del segundo rival y una estimación del daño de Púas y Trampa Rocas. Si detecta muchos cambios, favorece colocar trampas o usar movimientos de relevo.
- **Estados de 9.ª gen.** Opción independiente y desactivada por defecto. Colmillo Veneno pasa del 30 % al 50 % de intoxicación grave. Imagen ignora la reducción de daño físico por quemadura. Se mantienen los valores oficiales que ya usa Boundless, incluidos el 25 % de bloqueo por parálisis, el sueño de 1 a 3 turnos y la posibilidad de retroceso bajo parálisis.

## 1.7.21

La opción de IA competitiva de Challenge aprende patrones en individuales. Si ve dos entradas defensivas del mismo Pokémon ante el mismo tipo de ataque, puede anticipar la siguiente con cobertura neutral o supereficaz. Pierde confianza si dejas de cambiar. También reconoce ciclos de cuatro acciones como Protección, ataque, Protección, ataque y penaliza contraataques ante turnos pasivos. Los cambios voluntarios de la capa táctica tienen un turno de espera. Las predicciones no consultan la acción que acabas de elegir.

Las ROM que ya tienen la IA de la 1.7.20 reciben la mejora al actualizar. [Ver la comparación interactiva de cinco turnos](Simulacion-Challenge.html). Descarga el HTML y ábrelo en el navegador.

## 1.7.20

Activa **IA competitiva de entrenadores en modo Reto** en el randomizador o en el actualizador y elige Challenge dentro del juego. La opción viene desmarcada. Se aplica a los entrenadores y combates de instalaciones que usan la IA local. Conserva las reglas normales en Fácil y Normal.

La IA compara el daño mínimo estimado con los PS restantes y valora la precisión y la prioridad. Recuerda ataques observados y habilidades anunciadas durante el combate. Al cambiar, busca reservas que resistan los ataques vistos y tengan una respuesta supereficaz. En dobles valora el daño al compañero. Las decisiones de emergencia siguen a cargo del juego. La estimación no garantiza el KO.

## 1.7.19

- **Exclude Repels and Escape Ropes from rewards** excluye los tres repelentes y la Cuerda Huida de los sorteos.
- **One reward per Ogerpon mask** reserva una entrega por tipo. Adjunta el .sav al actualizar para contar la mochila, el equipo y el PC. Las copias sobrantes de la mochila pasan a ser máscaras que falten o Bayas Zreza si ya tienes todas. Usa la ROM con su copia del guardado y pulsa Continuar.
- **Randomize teams with alternate forms** quita la protección de equipos completos en ROM con entrenadores dinámicos. En partidas nuevas deja desmarcada la protección de equipos con formas alternativas.

## Empezar una partida

1. Descomprime el ZIP y abre [Randomizador-Boundless.html](Randomizador-Boundless.html) en tu navegador.
2. Selecciona tu copia limpia de **Boundless Black 2 v1.0.1**. El generador también reconoce una copia limpia de la 1.0. Las pruebas recientes se hicieron sobre la 1.0.1.
3. Elige un perfil como punto de partida y ajusta las casillas de **Pokémon**, **Combate**, **Objetos y MT** y **Reglas**.
4. Genera la ROM y abre el archivo `.nds` resultante en **melonDS**.

Para compartir una partida, exporta los ajustes con la semilla. Usad el mismo archivo de ajustes, la misma versión del randomizador y la misma ROM de partida.

## Actualizar sin perder tu partida

1. Guarda desde el menú del juego, cierra melonDS y guarda una copia de tu ROM (`.nds`) y del guardado normal (`.sav`).
2. Abre [actualizar.html](actualizar.html) y selecciona la ROM randomizada que ya juegas. Puedes adjuntar el guardado normal para descargar una copia con el mismo nombre base que la ROM actualizada.
3. Si seleccionaste ambos archivos, descarga las copias con el mismo nombre base y colócalas juntas. Si seleccionaste solo la ROM, copia el `.sav` con el mismo nombre que la ROM actualizada. También puedes usar la carpeta de guardados configurada en melonDS.
4. Abre la ROM actualizada y elige **Continuar** desde el título. Comprueba el equipo y el PC antes de guardar. Usa el guardado normal del juego.

Las opciones de generación, como el NPC, las grutas, el reparto de habilidades, los movimientos por ejemplar y los premios de combate, se conservan cuando ya están activadas en la ROM. Si ya activaste el NPC de cambio de forma, el actualizador amplía su catálogo en tu partida. Para activar una opción de generación desde cero, usa una copia limpia. La adaptación a Boundless Black 2 **v1.0.8** se sigue por separado. [Tarea #14](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/issues/14).

En el actualizador, **Sortear el Pokémon pendiente de Pokéstar Studios** permite activar ese regalo por separado. Se conserva la especie ya sorteada y se repara el envío al PC de las ROM antiguas que todavía entregaban a Pikachu Coqueta con el equipo lleno. Los Pokémon ya recibidos siguen en sus cajas.

En el actualizador, **Sortear las megapiedras fijas que quedan en el mapa** corrige las recogidas omitidas en versiones anteriores. Por defecto, el guardado adjunto se verifica y se copia byte por byte, con todas las megapiedras que ya obtuviste.

Activa **Poción shiny en Centros Pokémon** para comprarla por 50.000 ₽ en el mostrador especial. Se consume automáticamente desde la mochila al generar el siguiente Pokémon salvaje y garantiza que sea shiny. Si compras varias se usa una por Pokémon, incluso en encuentros dobles. No afecta a entrenadores, huevos ni regalos.

**Excluir megapiedras de legendarios y singulares** retira 13 piedras del sorteo sin excluir a los Pokémon. En el actualizador, selecciona también el guardado normal para cambiar las piedras de la mochila por otras que te falten de la misma categoría. Se consultan el equipo y las 40 cajas. Para cambiar una piedra equipada, quítasela al Pokémon y guarda antes de actualizar. Ambas opciones están desactivadas por defecto.

Activa **Volver a sortear megapiedras repetidas en premios y en el guardado seleccionado** y selecciona la ROM y el archivo `.sav` juntos. Se cuenta cada piedra equipada en el equipo y las 40 cajas del PC. Se conserva una copia en la mochila si ningún Pokémon lleva esa piedra y se sortean las copias sobrantes entre las que faltan de la misma categoría (Mega o Gigamax). La ROM comprueba mochila, equipo y PC al entregar recogidas y regalos compatibles. La opción viene desactivada. No modifica los Pokémon ni las tiendas. Si dos Pokémon llevan la misma piedra, quita una y guarda antes de actualizar para cambiar la copia de la mochila. Si se agota la categoría se conserva la piedra original.

### Cambiar los ataques que enseñan las MT

En la versión de desarrollo de `main`, abre **Objetos y MT** y marca **Sortear qué ataque enseña cada MT**. La casilla está desactivada en todos los perfiles. Si la activas, las 119 MT existentes pueden enseñar ataques del catálogo de Boundless, incluidos los de novena generación. Por ejemplo, la MT35 puede enseñar Ivy Cudgel. El disco y la descripción muestran el tipo y el efecto del ataque sorteado. Las MO conservan sus ataques y sus ubicaciones. El actualizador corrige las MT que habían recibido ataques de MO. Se aplica el veto de movimientos fulminantes si lo tienes activado.

El actualizador tiene la misma casilla y viene desmarcada. Márcala para sortear los ataques de una ROM que aún tenga sus asignaciones originales. Si ya están sorteados, se conservan al volver a actualizar.

### Sortear otro trío con la misma ROM

Activa **Sortear iniciales de familias de tres etapas** y **Volver a sortear los iniciales dentro del juego**. Abre el maletín de Bel en una partida nueva o carga un guardado normal anterior a la elección y vuelve a abrirlo. Un estado de emulador tomado con el maletín abierto recupera el trío que ya estaba en pantalla.

Para pasar una ROM con iniciales fijos al modo dinámico, marca **Sortear los iniciales dentro del juego** en el actualizador. Esa conversión usa el repertorio general de familias de tres etapas, sin legendarios ni singulares. Si ya elegiste inicial, conservas tu ejemplar.

## Pokémon

- **Salvajes.** Puedes conservar las especies, fijar un sustituto por zona o para todo el mapa, sortear cada hueco por separado o activar el sorteo al iniciar el encuentro según tus medallas. El nivel, el uso de formas alternativas y los filtros de especies tienen sus propios ajustes.
- **Iniciales, estáticos e intercambios.** Puedes sortear tres iniciales de familias con dos evoluciones por delante, los encuentros fijos y los Pokémon que recibes de personajes. La opción de etapa final desde nivel 50 se aplica a encuentros, rivales, regalos e intercambios. También puedes habilitar métodos de evolución en solitario.
- **Grutas ocultas.** La semilla fija los Pokémon de los huecos y grupos de las 20 grutas. El sorteo admite toda la Pokédex que permitan tus filtros y usa los sprites de seguidores en las grutas. Foongus y Amoonguss conservan su disfraz de Poké Ball. Poltchageist usa el sprite de Sinistcha en el mapa porque no figura en la tabla de seguidores de la base 1.0.1. El combate sigue siendo contra Poltchageist. Entrar de nuevo o reintentar el mismo encuentro conserva la especie. Se mantienen los niveles, los objetos y las reapariciones del juego.
- **Huevos de medalla.** La Criapokémon entrega un Huevo por medalla en los Centros Pokémon, uno por conversación. Los premios pendientes esperan hasta que haya espacio en el equipo. La eclosión rápida es una casilla independiente que permite eclosionar en un ciclo de pasos.
- **Pokéstar Studios.** El ajuste de encuentros fijos sortea el regalo de nivel 25. Se conservan las condiciones originales y el envío al PC si el equipo está lleno.
- **NPC de cambio de forma.** Activa la casilla en **Pokémon** y habla con el NPC de la planta baja del Centro Pokémon de Ciudad Engobe. Responde Sí para elegir un ejemplar y su forma. Puedes salir con No o B. El catálogo incluye 88 especies, con formas de Alola, Galar, Hisui y Paldea y variantes como las letras de Unown. Rotom conserva su desbloqueo en Ciudad Caolín y la selección de movimientos de electrodoméstico. Deoxys se desbloquea en Ciudad Esmalte. Las fusiones, las Megas y las formas que dependen de un objeto, movimiento o efecto de combate siguen usando sus reglas originales.

## Combate

- **Entrenadores.** Puedes conservar sus equipos, fijar un sustituto, sortear cada miembro o sortear al iniciar el combate según tus medallas. Hay ajustes para objetos equipados, ataques elegidos por el juego y equipos con formas alternativas. Los puestos con Mega admiten un sustituto compatible con su megapiedra y con las reglas del encuentro.
- **Habilidades.** El sorteo general y los filtros de habilidades se pueden ajustar por separado. En **Excluir habilidades individualmente**, puedes marcar por separado Superguarda, Potencia, Energía Pura, Amor Filial, Veleta, Trampa Arena y Sombratrampa. Las siete casillas vienen desmarcadas. **Dos habilidades normales y una oculta por forma** completa las tres ranuras de cada forma con ficha propia y asigna repertorios propios, con las habilidades de guion reservadas. En una Mega, cada ranura de origen activa su pareja en la misma ranura de la ficha Mega. El informe de la semilla muestra las parejas.
- **Movimientos por nivel.** Puedes conservarlos, reordenarlos, sustituirlos con preferencia por el tipo o sortearlos de cualquier tipo. **Sortear por ejemplar** usa la semilla y la identidad guardada del Pokémon para fijar su reparto. Los ataques iniciales, la subida de nivel y el Recordador consultan el mismo reparto. Al evolucionar se aplican los niveles de aprendizaje de la nueva forma y se conservan los movimientos ya aprendidos. El veto de movimientos fulminantes es independiente.
- **Tres habilidades.** Activa la casilla correspondiente en el generador o el actualizador para que cada ficha compatible tenga dos habilidades normales distintas y una oculta. La opción incluye las Megas y los Gigantamax. Las formas que dependen de sus habilidades propias, como Aegislash, Morpeko, Wishiwashi y Mimikyu, mantienen sus habilidades originales.
- **IA de entrenadores.** Si activas **Mejorar la IA de los entrenadores**, los rivales tienden a atacar cuando pueden infligir daño y frenan el uso repetido de movimientos de estado o de mejora de estadísticas.
- **Ataques rivales tras la cuarta medalla.** La opción independiente garantiza que cada Pokémon de entrenador rival tenga al menos dos ataques distintos de daño con potencia base de 60 o más a partir de cuatro medallas. Los equipos que ya cumplen el mínimo conservan sus ataques.
- **Pokédex.** El panel opcional muestra las habilidades de las especies capturadas. Pulsa **Y** en **INFO** para recorrer sus fichas Mega y volver a las habilidades de la forma normal. Con la opción de tres ranuras, cada ficha Mega muestra sus tres habilidades. El panel alinea las ranuras y destaca en dorado la habilidad oculta y el distintivo Mega. **Abrir la Pokédex desde el menú del equipo** añade **POKEDEX**, que abre la ficha de la forma elegida y vuelve al mismo Pokémon con **B**. Si los movimientos de campo llenan el menú, la entrada está dentro de **POKEMON INFO**.
- **Gigantamax en la Pokédex.** Si activas **Mostrar Gigantamax en INFO de la Pokédex**, **Y** recorre sus fichas junto a las Megas de la especie capturada. También se puede activar en el actualizador si la ROM ya tiene el panel de habilidades de la Pokédex.
- **Información durante el combate.** En **Lucha**, mantén **SELECT** sobre un ataque para consultar su tipo, categoría, potencia, precisión y efecto. **Y** activa la megaevolución cuando está disponible. Mantén **R** para ver los tipos actuales junto a las barras de PS.

## Objetos y MT

- **Premios aleatorios por vencer a personajes míticos.** Activa la casilla al generar la ROM. La semilla fija un objeto adicional por reto, con los filtros de objetos de tus ajustes. Lo recibes tras la primera victoria con el aviso de objeto recibido del juego. Si la mochila está llena, vuelve a hablar con el mismo entrenador para cobrarlo, también si estaba pendiente al actualizar.
- **Retos con premio.** Valerie, Wattson, Korrina, Brycen, Leon, Clemont, Diantha, Crasher Wake, Misty, Lt. Surge, Nessa, Dawn, Red, AZ y Cynthia en sus encuentros especiales de campo.
- **Sorteo fijo o al recoger.** Activa el sorteo de objetos del mapa para cambiar recogidas, regalos compatibles y MT de los gimnasios. La casilla **Calcular el premio de mapa al recogerlo** calcula el premio de las recogidas ordinarias compatibles al interactuar. Con el sorteo de objetos activado, **Variar los objetos y premios en cada partida nueva** cambia también regalos de NPC, premios de gimnasio, papeleras, objetos de grutas, tiendas, casino y premios de combate compatibles al elegir **Nueva partida** en la misma ROM. Viene desmarcada en todos los perfiles. Continuar el guardado o reintentar con la mochila llena conserva el premio. Las MT y las megapiedras conservan su categoría. El casino muestra el nombre del objeto o del ataque que enseña la MT y su precio antes del canje. Se conservan las cantidades y se aplican los filtros elegidos.
- **Evoluciones en la Pokédex.** Activa la opción en el randomizador o en el actualizador. En la pantalla INFO de un Pokémon capturado, mantén L y pulsa SELECT para abrir las fichas y pasar entre sus rutas de evolución. Pulsa SELECT solo para leer la descripción de la especie.
- **Objetos de legendarios.** Al excluir legendarios y singulares, sus objetos exclusivos y piedras de transformación salen del sorteo. Las máscaras de Ogerpon, los Drives de Genesect y las Memories de Silvally siguen disponibles.
- **MT.** Puedes cambiar por separado el ataque que enseña cada MT, las MT que aparecen en tiendas y premios, y su compatibilidad por especie o forma. **Sustituir las MT repetidas por objetos normales** entrega un objeto compatible si ya tienes la MT de una fuente admitida y conserva su cantidad. La sustitución funciona con el sorteo por categoría y por partida. Para recuperarla en una ROM ya generada, activa la opción de MT repetidas en el actualizador.
- **Mercado de Ciudad Fayenza.** Los puestos de objetos de evolución, megapiedras y Memories conservan sus artículos y precios originales. El actualizador los restaura en ROM existentes.
- **Filtros y reutilizables.** Puedes excluir curativos, cartas, megapiedras, Repartir Exp., objetos X y bayas sin efecto en combate por separado. La casilla **Excluir bayas sin efecto en combate** viene desmarcada en todos los perfiles. También filtra los premios de la Torre Negra y el Cavernogal Blanco. Los objetos reutilizables, como Restos, Banda Focus y Globo Helio, cambian de ubicación en las recogidas compatibles sin generar copias adicionales. Las gemas, las bayas y los objetos consumidos al evolucionar siguen en el sorteo ordinario.
- **Tiendas y Caramelos Raros.** Puedes fijar el precio de las Poké Balls en **1 ₽** y activar las tandas de Caramelos Raros. La bolsa y el límite de nivel acotan la cantidad. El juego aplica cada nivel con su aprendizaje y evolución. Pulsa **B** entre caramelos para conservar los que queden.

Las tiendas conservan el surtido original de Poké Balls. La casilla de precio a ₽1 sigue disponible para las tiendas que cobran dinero.

### Regalos ligados al guion

| Regalo | Comportamiento |
| --- | --- |
| Regalo de N en Ciudad Fayenza | Con el sorteo de encuentros fijos, Rood entrega un Pokémon de nivel 25 elegido por la semilla. Su Entrenador Original sigue siendo N. |
| Regalo del laboratorio de la Ruta 6 | Con el sorteo de encuentros fijos, el laboratorio entrega un Pokémon de nivel 30 elegido por la semilla. Los cuatro Deerling estacionales siguen en exposición. |
| Regalo de Pokéstar Studios | Con el sorteo de encuentros fijos activado, recibes un Pokémon sorteado al nivel 25. Si el equipo está lleno, va al PC. Con la opción desactivada, recibes el Pikachu Coqueta original. El mismo Pokémon sorteado se entrega al equipo o al PC. Los préstamos para las películas mantienen sus reglas. |
| Premios de los líderes de Teselia | Las ocho MT se sortean al activar los objetos del mapa. El juego muestra el objeto que realmente se entrega. |
| Premios de los líderes de Johto | Las cinco MT también se sortean. También se sortean los otros tres premios. La Poción Secreta y la Regadera se conservan para sus requisitos de progreso. |
| Premio de Kate en la Ruta 34 | Entra en el sorteo general de regalos de personajes. El premio sigue siendo de una unidad y la comprobación de espacio usa el objeto sorteado. |
| Regalos de la Torre Bellsprout, la Ruta 32 y el canje de la Escama Roja | El sorteo de objetos cambia el premio. Se conservan las cantidades y la Escama Roja sigue siendo necesaria para el canje. |

Si ya tienes la MT sorteada de un líder, se aplica la misma sustitución que en el resto del mapa y recibes un objeto común. Al actualizar, el sorteo afecta a las entregas pendientes. Los indicadores de entrega y el contenido del guardado se conservan. Si llevas el equipo lleno, haz hueco antes de reclamar el regalo de N o el del laboratorio.

El sorteo de encuentros fijos cubre también los ocho premios Pokémon del PWT, la venta del Puente Progreso, los fósiles, los Huevos de regalo, los regalos de Lylia y los combates de los Ultraumbrales. Los indicadores y desbloqueos del guion siguen la secuencia original. Se conserva el Kubfu de Alder porque su misión requiere criarlo y elegir un pergamino.

Los Pokémon prestados para las películas de **Pokéstar Studios** conservan sus habilidades y EV de guion. Los regalos compatibles del público se sortean al recibirlos, con los filtros de objetos del suelo y la cantidad original.

## Reglas y Nuzlocke

- **Pokévial.** Marca su casilla en **Mochila → Objetos clave** para usarlo con **Y** junto con tus otros accesos. Desde Y o la mochila, confirma para gastar una carga. Si está vacío o el equipo está sano, aparece un aviso. Recibes una carga al entrar por primera vez en un Centro Pokémon tras elegir inicial. Cúrate allí para rellenarlo. La capacidad aumenta una por medalla hasta nueve. Cada uso recupera PS, PP y estado de los Pokémon que siguen en pie.
- **EV.** La casilla correspondiente desactiva los puntos de esfuerzo para tu equipo y los rivales y retira fuentes de entrenamiento compatibles.
- **Shiny.** **Personalizar la probabilidad shiny** admite denominadores pares entre 2 y 65.536. La interfaz muestra la probabilidad efectiva por tirada. Por ejemplo, elegir 100 da una probabilidad de aproximadamente 1 entre 100,05. Puedes conservar la probabilidad original de la ROM.
- **Nuzlocke.** Puedes activarlo al acabar el tutorial de captura de Bel y añadir registros independientes para 129 encuentros estáticos y para las 20 grutas. El primer encuentro elegible de un estático consume su oportunidad al iniciar el combate, incluso si huyes o lo debilitas. Las variantes del mismo evento comparten una oportunidad. En Montaña Reversia, el exterior y la cueva comparten el registro de zona. [Auditoría de Montaña Reversia](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/issues/8).
- **Indicadores de captura.** En combate, la Poké Ball verde señala un encuentro elegible, la dorada un shiny que puedes capturar y la roja una especie que consta como capturada. La pantalla inferior y el radar del **Holomisor** muestran el estado de captura de la zona o de la gruta cuando se activa su registro propio. El radar también muestra las capturas extra de rescate que quedan tras un wipe.

## Correcciones aplicadas a la base 1.0.1

`main` integra correcciones de revisiones oficiales posteriores para el arranque en hardware, la experiencia en combate, la salida de la pantalla del equipo y la recuperación de guardados interrumpidos. También incorpora correcciones de shiny para Reshiram y Zekrom, las grutas ocultas y el cálculo de las tiradas en encuentros compatibles. Los detalles de cada cambio están en el [historial](CHANGELOG.md).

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

## Colaborar

1. Clona el repositorio y abre `Boundless-Black-Global-Randomizer` como proyecto.

   ```sh
   git clone https://github.com/GalexY3/Boundless-Black-Global-Randomizer.git
   ```

2. Consulta el [tablón de tareas](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/issues/1), asigna la issue y prepara el cambio desde una rama.
3. Prueba con copias locales de la ROM y del guardado. Usa `local/` para los archivos de prueba. Git ignora esa carpeta.
4. Abre el pull request hacia la rama indicada en la issue. Para cambios dirigidos a `main`, usa `Closes #N` si la integración completa la tarea.

| Archivo | Para qué sirve |
| --- | --- |
| [Randomizador-Boundless.html](Randomizador-Boundless.html) | Generar una ROM con semilla y ajustes |
| [actualizar.html](actualizar.html) | Aplicar cambios a una ROM ya randomizada |
| [arranque.html](arranque.html), [reparar.html](reparar.html) y [diagnostico.html](diagnostico.html) | Herramientas de arranque, reparación y diagnóstico |
| [nativo/](nativo/) | Fuentes ARM para las funciones integradas en los HTML |
| [AGENTS.md](AGENTS.md) | Indicaciones de trabajo y pruebas en el repositorio |

Las auditorías previas siguen disponibles para consultar [el sorteo de objetos](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/blob/32df8a8f0a8ff3501fe7bd64efbdf614392486d6/README.md#evaluaci%C3%B3n-del-sorteo-din%C3%A1mico-de-objetos), [el registro de Montaña Reversia](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/blob/32df8a8f0a8ff3501fe7bd64efbdf614392486d6/README.md#registro-de-captura-de-monta%C3%B1a-reversia) y [las demás formas Pokémon](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/issues/6).

Para editar el radar del Holomisor, ejecuta `python nativo/compilar-radar.py` con las herramientas de LLVM accesibles desde la terminal.
