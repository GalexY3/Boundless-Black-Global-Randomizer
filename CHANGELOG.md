# Historial de cambios

Cambios del randomizador para Boundless Black 2. [Descargar el ZIP actual de `main`](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/archive/refs/heads/main.zip) · [Publicaciones anteriores](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/releases).

La primera etapa del proyecto está documentada desde la versión inicial hasta la 1.5.7. El último problema que se comunicó en esa etapa fue el bloqueo del Recordador de Movimientos, corregido en la 1.5.8.

## 1.7.59 · Ruta 14, recompensas e IA Reto experimental

El sorteo de campo y regalos excluye medicinas, repelentes y objetos de huida. La Ruta 14 incluye la megapiedra del evento local. Al actualizar, los catálogos por partida conservan los índices y pueden afectar a tiendas compartidas. En Challenge se ajustan Onda Trueno y los movimientos de apoyo. Las dos series de validación empataron en 863 victorias de 2.200 por versión. [Pruebas, compatibilidad y límites](AVENTURA.md).

## 1.7.58 · IA Reto: Rescate

- **Cambios voluntarios en individuales:** recupera algunos cambios que el prototipo vetaba, solo cuando la reserva pasa los controles de seguridad y el coste de quedarse parece mayor. La nueva evaluación se limita a los PS, las trampas propias, las subidas visibles y los ataques observados del rival; no usa su identidad oculta bajo Ilusión. No modifica dobles, relevos forzosos ni el historial de 16 acciones.
- **Instalación:** ambos HTML usan el mismo código Thumb congelado. Se incrementa en 1 KiB el espacio del código de la IA sin aumentar el tamaño de la ROM. Se reconoce la partida de la 1.7.55 sin perder el guardado; una segunda actualización no cambia la ROM. La prueba privada 1.7.57 tiene una marca distinta; las versiones 1.7.56 y 1.7.57 no se publicaron.
- **Resultados:** 69.120 combates de Showdown en dos reservas independientes. Estimación de **+0,12 pp** frente a 1.7.55 (IC95 %: −0,14 a +0,38) y **−0,03 pp** frente al prototipo privado (−0,10 a +0,05). El criterio de superioridad del experimento no se cumplió; se publica Rescate por elección posterior del mantenedor. No se midió rendimiento en hardware real ni se comparó con la IA original. [Pruebas y trazabilidad](nativo/pruebas-showdown.md#1758).

## 1.7.55 · Evaluación de daño en relevos y cambios defensivos

- **Relevo tras KO:** comprueba PP, requisitos, daño estimado, prioridad, velocidad y trampas antes de valorar un ataque de la reserva. Usa la cobertura rival revelada, sin leer ranuras ocultas. La nueva evaluación no se aplica a dobles.
- **Cambio voluntario:** vuelve a valorar el cambio defensivo que propone el motor. Puede conservar al activo o elegir una reserva viable si la propuesta no tiene una respuesta utilizable.
- **Espacio:** reubica la zona de memoria de la IA y amplía el overlay sin recortar el historial de 16 acciones ni eliminar zonas. El tamaño de la ROM no cambia. Generador y actualizador llevan el mismo binario.
- **Pruebas:** +1,82 puntos de victoria frente a 1.7.53 en el primer banco de Showdown; +0,14 en la réplica, sin ventaja concluyente. [Datos, comandos y límites](nativo/pruebas-showdown.md#1755). Reto se mantiene opcional.

## 1.7.53 · IA Reto en individuales

Cambios acumulados desde la 1.7.46, incluida la rama de pruebas 1.7.47 a 1.7.50:

- **Relevos tras una baja.** Compara los PS que restan tras las trampas, la prioridad de ataques letales con PP y la respuesta que el rival ha mostrado. No da por ganado un empate de velocidad ni valora un duelo contra un objetivo ya debilitado. Mantiene el criterio anterior en dobles.
- **Cambios voluntarios.** Revisa si un cambio consigue presión real, reduce las lecturas repetidas que fallan y evita potenciarse si un objeto de elección dejaría al atacante bloqueado. Corrige el uso de varios ataques condicionados.
- **Actualización.** El generador y el actualizador llevan el mismo binario ARM. Se reconocen las revisiones anteriores de Reto hasta 1.7.50 y sus ajustes exportados. Reto sigue siendo opcional. Se comprueba el espacio del código y se rechazan enganches desconocidos.
- **Laboratorio.** Compara dos versiones con los mismos equipos y órdenes hasta que toman decisiones distintas. El estudio incluye 93 cambios de resultado favorables y desfavorables al sustituir solo la primera orden distinta. Se separan las órdenes rechazadas, las bajas antes de actuar y los KO inmediatos.
- **Verificación.** [Pruebas reproducibles](nativo/pruebas-showdown.md#1753), con comparación sintética, enfrentamientos directos, tres rivales externos al duelo y comprobaciones del código ARM. Se validó **Continuar** en melonDS, un combate y un relevo real después de una baja. No se distribuyen juegos, guardados ni estados.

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

En individuales de Reto, la IA puede buscar un relevo resistente cuando una prioridad revelada amenaza con debilitar al Pokémon activo antes de su remate. Ante un rival con Ataque aumentado, también contempla varias prioridades físicas posibles aunque su especie normalmente no las aprenda. Conserva el remate propio si puede adelantarse. El actualizador migra las instalaciones de Reto existentes.

## 1.7.35

El laboratorio registra en Showdown la jugada de la IA antes de recibir la del jugador y distingue las jugadas simultáneas de los relevos obligatorios. Ante un rival potenciado en Campo de Hierba, considera el riesgo de prioridad contra un Pokémon débil a Planta y busca un relevo sano que resista y pueda rematar. Para tener en cuenta los movimientos aleatorios, estima el riesgo sin dar por conocido el ataque.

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

## 1.7.27

En individuales, la IA de Reto valora los dos tipos visibles del rival antes de que revele sus ataques. Da más peso a los relevos rápidos y sanos con ventaja de tipo, evita volver enseguida al mismo compañero y distingue entre un KO que puede asegurar con prioridad y otro que podría perder por velocidad. Exige dos ejemplos antes de anticipar un cambio con un ataque de cobertura. El actualizador migra automáticamente la IA de Reto instalada.

## 1.7.26

En individuales, la IA de Reto compara la precisión de sus ataques, prepara remates con prioridad y busca relevos cuando el rival resiste parte de sus movimientos. Puede responder a un cambio con otro y evita enviar a un compañero débil a una cobertura ya revelada. También valora potenciarse si puede rematar con prioridad y el daño esperado es bajo. El actualizador migra la IA instalada.

## 1.7.25

En individuales, la IA de Reto aprende en qué turno sueles cambiar y aprovecha las rotaciones o varios ataques débiles para potenciarse, curarse o colocar trampas. Si te quedas para castigar su predicción, se vuelve más prudente hasta que vuelves a cambiar en ese momento. Compara secuencias de dos ataques con las respuestas que ya has mostrado y, al elegir un relevo, intenta conservar resistencias únicas para más adelante. El actualizador migra la IA de Reto instalada.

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

- El perfil base deja de proteger equipos completos por una forma alternativa. El actualizador permite retirar esa protección en equipos dinámicos sin cambiar la semilla.
- Dos opciones independientes excluyen los tres repelentes y la Cuerda Huida de las recompensas o reservan cada máscara de Ogerpon para su evento original.
- Al adjuntar el guardado, el actualizador cambia las máscaras sobrantes de la mochila por tipos que falten y después por Bayas Zreza. Cuenta las equipadas en el equipo y las cajas. No modifica los Pokémon.

## 1.7.18

- **Tabla ARM9.** Se admiten tablas con más secciones cuando las direcciones, tamaños y límites coinciden con la distribución de memoria de Boundless.

## 1.7.17

- **Poción shiny.** Los encuentros salvajes de Boundless ya consumen la poción al crear el Pokémon y aplican el shiny garantizado. El actualizador corrige las ROM de la 1.7.16 que ya tenían la opción.

## 1.7.16

- **Poción shiny.** Opción para venderla por 50.000 ₽ en los Centros Pokémon. Se consume al generar el siguiente Pokémon salvaje y garantiza que sea shiny.
- **Megapiedras.** Filtro independiente para excluir 13 piedras de legendarios y singulares, también en premios por partida y sorteos de duplicados. Con el guardado adjunto, permite cambiar las de la mochila por piedras que faltan de la misma categoría.

## 1.7.15

- **Actualizador.** Corrige el error de tabla ARM9 al combinar fichas de evolución y protección de megapiedras en ROM con muchas opciones. Se aprovecha el espacio libre comprobado al final de la tabla de entrenadores sin ampliar los límites de arranque.

## 1.7.14

- **Megapiedras equipadas.** La opción de evitar duplicados consulta también el equipo y las 40 cajas del PC, tanto al recibir premios compatibles como al reparar la mochila. Las piedras equipadas se mantienen. El actualizador reconoce la protección de la 1.7.13 y la amplía sin necesidad de comenzar otra partida.

## 1.7.13

- **Megapiedras repetidas.** El randomizador y el actualizador permiten evitar duplicados en recogidas y regalos compatibles. Si adjuntas la partida y marcas la opción, el actualizador conserva una de cada piedra en la mochila y cambia las copias sobrantes por otras que faltan de la misma categoría.

- **Cápsula y Parche Habilidad.** Ambos se venden por 15.000 ₽ cada uno en el mostrador especial de todos los Centros Pokémon, incluso con el sorteo de objetos por partida. El actualizador repone las dos entradas en las ROM que las tenían sorteadas.

## 1.7.12

- **Mercado de Ciudad Fayenza.** El generador protege los tres inventarios que lee el juego y el actualizador restaura el surtido y los precios originales de los puestos de evolución, megapiedras y Memories.

## 1.7.11

- **Bloqueo en la Ruta 5.** El generador conserva las coordenadas de la escena. El actualizador restaura los valores que un sorteo anterior confundió con especies Pokémon.
- **Actualizador.** Se conservan las recogidas de megapiedras que ya tienen una sustitución válida aunque el objeto original esté excluido del catálogo. La lista de premios de las MT repetidas se lee del cartucho para liberar memoria de arranque.
- **Protección de las MO.** Sus ataques quedan fuera del sorteo de MT y sus entregas conservan los objetos originales. El actualizador vuelve a sortear solo las MT que habían recibido un ataque de MO.
- **Objetos de legendarios.** Al excluir legendarios y singulares, el sorteo omite sus objetos exclusivos y piedras de transformación. Las máscaras de Ogerpon, los Drives de Genesect y las Memories de Silvally siguen en el sorteo.

- **Pokédex.** Una opción añade fichas de evolución a la pantalla INFO. Mantén L y pulsa SELECT para ver el Pokémon de destino, la condición y las demás rutas. SELECT solo abre la descripción de la especie. El actualizador corrige el atajo en ROM que ya tienen las fichas.

- **MT repetidas.** Sustituir una MT que ya tienes por un objeto al azar funciona junto al sorteo por categoría y por partida. El actualizador permite recuperar la regla en una ROM ya generada.

- **Integridad del actualizador.** Se verifican los CRC y las huellas SHA-256 del guardado, y la cabecera y el directorio de archivos de la ROM de salida.
- **Actualizador.** Un solo selector admite una ROM y su guardado opcional. Al seleccionar ambos, las copias se descargan con el mismo nombre base.
- **Megapiedras fijas.** El sorteo incluye 42 recogidas con guion propio, entre ellas la Pyroarite. El guardado se copia byte por byte y conserva las megapiedras ya obtenidas.
- **Pokéstar Studios.** La escena de la primera película y la entrega posterior del personal usan la misma especie sorteada, tanto al equipo como al PC. Las ROM previas conservan la especie que ya tuviesen asignada.
- **Nombres del casino y premios míticos.** El menú muestra el nombre del ataque que enseña cada MT y el nombre de los demás objetos, con su precio. Los premios de entrenadores míticos usan el aviso de objeto recibido del juego, también al volver por uno pendiente.
- **Pokéstar Studios.** El actualizador repara el regalo al PC de una ROM antigua aunque solo se pueda identificar la especie sorteada en la entrega al equipo. También permite activar por separado el sorteo de ese regalo si sigue pendiente.
- **Generación de ROM.** El randomizador y el actualizador comparten la reserva del ejecutable cuando se combinan el sorteo de ataques de las MT y las mejoras de combate rival.
- **Bayas sin efecto en combate.** Nueva casilla desactivada por defecto para excluir estas bayas de los sorteos, las tiendas y las recompensas compatibles. La Torre Negra y el Cavernogal Blanco entregan bayas de combate en su lugar.
- **Objetos y premios por partida.** La casilla desactivada por defecto extiende el sorteo por partida a las entregas compatibles de NPC y de líderes, recogidas, papeleras, grutas, tiendas, casino y premios de combate. Cada guardado conserva su reparto al continuar o reintentar. Las MT y las megapiedras conservan su categoría.
- **Poké Balls en tiendas.** Las tiendas conservan el surtido original de cada tipo de Ball. El actualizador repara los surtidos que se sortearon en versiones anteriores. El ajuste de precio a ₽1 sigue siendo independiente en el generador.
- **Presentación de las MT.** El disco usa el color del tipo del ataque que enseña y la mochila muestra su descripción. El actualizador corrige también las MT ya sorteadas.
- **Generación y actualización.** La reserva de memoria se recalcula al combinar parches compatibles. Si una combinación supera el presupuesto de arranque, la interfaz muestra ese motivo. Los errores sin traducción conservan su detalle original.
- **Filtros de habilidades.** Superguarda, Potencia, Energía Pura, Amor Filial, Veleta, Trampa Arena y Sombratrampa tienen casillas independientes, desmarcadas por defecto. Los ajustes antiguos con el filtro conjunto activado marcan las siete al importarse.
- **Tres habilidades.** Con la casilla activada, todas las fichas compatibles, incluidas las Megas y los Gigantamax, tienen dos habilidades normales y una oculta. Las formas que dependen de sus habilidades propias conservan su repertorio. El actualizador puede completar las triples existentes y regenerar las fichas.
- **Gigantamax en la Pokédex.** Activa la casilla para recorrer las fichas Gigantamax con **Y** en **INFO**, como las Megas.
- **Combates rivales.** Dos opciones independientes reducen la repetición de movimientos de estado y garantizan dos ataques distintos de al menos 60 de potencia en cada Pokémon rival cuando ya tienes cuatro medallas. Ambas vienen desactivadas.
- **Ataques de MT.** La casilla **Sortear qué ataque enseña cada MT** está desactivada en todos los perfiles y en el actualizador. Al activarla, las 119 MT existentes pueden enseñar ataques del catálogo de Boundless, incluidos los de novena generación. Las MO conservan sus ataques y el actualizador respeta los sorteos ya hechos. [Tarea #89](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/issues/89).
- **Habilidades.** Wimp Out pasa a ser Inner Focus (Foco Interno) en ROM nuevas y partidas existentes. Emergency Exit conserva su efecto. [Tarea #90](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/issues/90).
- **Pokémon de regalo y estáticos.** El sorteo de estáticos incluye los regalos de Alder. El requisito de amistad de Alder sigue aceptando un Kubfu recibido antes de actualizar la ROM. [Tarea #89](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/issues/89).
- **Recompensas por categoría.** Las entregas, recogidas, grutas y tiendas con sorteo conservan la categoría de cada megapiedra y MT. El sorteo incluye regalos de objetos reutilizables como Eviolite y Casco Dentado. Se conservan los objetos clave, las MO y las 10 Poké Balls que entrega Bel. [Tarea #89](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/issues/89).
- **Fósiles dinámicos.** Nueva opción en el generador y en el actualizador: cada vez que se revive un fósil, en el Museo de Ciudad Esmalte o en Ciudad Mayólica, se sortea un Pokémon nuevo, aunque sea el mismo tipo de fósil. Cada fósil elige entre hasta 64 especies según el equilibrio de especies (en el actualizador, por total de estadísticas base y sin legendarios). El actualizador la trae activada por defecto.
- **Revivir fósiles en Ciudad Mayólica.** Nueva opción en el generador y en el actualizador: un científico con bata marrón del Centro Pokémon de Ciudad Mayólica revive fósiles con el mismo servicio del Museo de Ciudad Esmalte. Comparte su progreso y las especies que haya sorteado el randomizador. El actualizador la trae activada por defecto para añadirlo a partidas en curso. Usa un sprite propio y el resto de científicos no cambia; el actualizador también recolorea al científico de las ROM que ya lo tenían. Si guardaste dentro de ese Centro, sal y vuelve a entrar para verlo.
- **Descripciones de la Pokédex.** Se corrige el cifrado de las descripciones de habilidades y de las fichas Mega que mostraban signos de interrogación. El actualizador repara los textos de las ROM existentes. [Tarea #80](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/issues/80).
- **Ficha de ataques en combate.** Al mantener SELECT en Lucha, la ficha usa los tonos oscuros del menú y destaca el nombre del ataque en dorado. El tipo y la categoría, la potencia y la precisión aparecen encima del texto del efecto. [Tarea #76](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/issues/76).
- **Bloqueo del visor de ataques.** El panel usa la memoria asignada al menú de combate al preparar el texto de las estadísticas. El actualizador repara las ROM que ya tienen el panel. [Tarea #78](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/issues/78).

## 1.7.10

- **Cámara original de combate.** La tabla de accesos del PokéVial se guarda aparte. El actualizador restaura el eje de la cámara que sobrescribió la 1.7.7, conserva los accesos registrados y recupera las transiciones originales de los combates. [Tarea #73](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/issues/73).

## 1.7.9

- **Transición de combate sin giro.** Los encuentros normales contra salvajes y entrenadores usan la onda que mantiene recta la imagen del mapa. Los combates especiales conservan sus entradas propias. [Tarea #70](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/issues/70).

## 1.7.8

- **Atajo del PokéVial.** Corrige el nombre en el menú de Y y los mensajes que comparten Y y la mochila. [Tarea #68](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/issues/68).
- **Primera carga.** Tras elegir inicial, la primera entrada en un Centro Pokémon entrega el PokéVial con 1/1 cargas. El contador de la mochila se actualiza también en inglés. [Tarea #69](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/issues/69).
- **Transición de combate.** Si el mapa carece de memoria para la animación seleccionada, la entrada a combate usa la onda blanca del juego como alternativa. [Tarea #70](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/issues/70).

## 1.7.7

- **Registro del PokéVial.** Marca su casilla en Objetos clave y úsalo con Y junto con los demás accesos. Desde la mochila y desde Y, el juego avisa si faltan cargas o si el equipo está sano. Si puede curarlo, pregunta antes de gastar una carga. [Tarea #46](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/issues/46).

## 1.7.6

- **Iniciales.** El modo dinámico sortea tres especies al abrir el maletín de Bel. El trío fijo sigue disponible en el generador. El actualizador permite convertir una ROM fija.
- **Starters.** The in-game mode rolls three starters when Bianca’s case opens. The generator also offers a fixed trio, and the updater can enable the in-game roll on existing ROMs.

## 1.7.5

- **Combate.** Se traducen al inglés las etiquetas del panel de ataques y los nombres de tipos junto a las barras de PS. El actualizador lo aplica a ROMs ya randomizadas.
- **Battle.** The move details panel and HP-bar type labels now use English on both new and updated ROMs.

## 1.7.4

- **Pokédex.** Y vuelve al panel de habilidades de la forma normal después de la última ficha Mega.
- **Combate.** Mantén SELECT sobre un ataque en Lucha para ver su descripción. Y activa la megaevolución.
- **Controls.** Y cycles back to the base Pokédex entry. Hold SELECT to inspect a move in Fight. Press Y to Mega Evolve.

## 1.7.3

- **Pokédex.** Se alinean las ranuras de habilidad y se destaca la oculta en dorado. El distintivo Mega y la variante aparecen a la derecha.
- **Pokédex.** Aligned ability slots with a gold highlight for the Hidden Ability. The Mega badge and variant sit in their own column.

## 1.7.2

- **Regalos, premios y estáticos.** Se amplía la cobertura a los premios Pokémon del PWT, los fósiles, los Huevos de regalo, los Ultraumbrales, las variantes de Kyurem y más entregas de guion. Pokéstar Studios usa la misma especie al entregar al equipo o al PC.
- **Regalos de objetos.** Se sortean los premios de la Torre Bellsprout, la Ruta 32, el canje de la Escama Roja y los tres premios de Johto que son objetos. Se respetan las cantidades y el requisito del canje.
- **Gifts, rewards, and statics.** Expanded coverage for PWT prizes, fossils, gift Eggs, Ultra Wormholes, Kyurem variants, and more event gifts. Pokéstar uses the same roll for party and PC delivery. The Sprout Tower, Route 32, and Red Scale exchange rewards join the field item roll, alongside the three Johto Gym item prizes.

## 1.7.1

- **Regalos Pokémon.** Con el sorteo de encuentros fijos se incluyen el Pokémon de N (nivel 25) y el regalo del laboratorio de la Ruta 6 (nivel 30). Se conservan el Entrenador Original de N y la exposición de Deerling.
- **Pokémon gifts.** The static encounter option includes N’s gift (level 25) and the Route 6 lab gift (level 30). The updater covers unclaimed gifts in runs that already use the option.

## 1.7.0

- Added English and Spanish interfaces with clearer option descriptions, including when a result is fixed by the seed, which rewards are eligible, and when Nuzlocke opportunities are spent.
- Localized the randomizer’s in-game additions to English. The party command reads **POKEDEX**. Existing randomized ROMs receive the text update through the updater.

- La interfaz en inglés y español aclara cuándo se fija cada resultado, qué recompensas entran en el sorteo y cuándo se gasta una oportunidad Nuzlocke.
- Los textos añadidos dentro de la ROM están en inglés. La entrada del equipo dice **POKEDEX**. El actualizador aplica los textos a partidas existentes.

## 1.6.9

- **Pokévial con Y.** Si Y está libre, puedes usar el Pokévial en el mapa. Los accesos registrados conservan la prioridad. La cura sigue gastando una sola carga cuando el equipo la necesita. [Tarea #46](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/issues/46).

- **NPC de cambio de forma.** La conversación muestra una pregunta antes del selector. Elige Sí para continuar o No o B para salir. El actualizador amplía el diálogo si ya tenías el NPC activado. [Tarea #51](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/issues/51).

## 1.6.8

- **Regalos y casino.** Los regalos de Flash, Frustration, Return, Rest, Snarl y Charcoal entran en el sorteo de campo. Las MT del Casino del Callejón usan el ajuste de MT en venta. El canje mantiene su precio en fichas y muestra el premio comprado. La Scizorite del evento y la megapiedra del casino cambian de sitio si el sorteo admite megapiedras. [Tarea #48](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/issues/48).

- **Habilidades en la Pokédex.** INFO usa tres líneas para las Megas con dos habilidades normales y una oculta. La ficha de la especie mantiene los controles L, R y L+R. [Tarea #44](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/issues/44).

- **Pokéstar Studios.** El ajuste de encuentros fijos cambia el regalo de nivel 25. El evento sigue enviando el Pokémon al PC si el equipo está lleno. [Tarea #45](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/issues/45).

- **Premios de combates míticos.** Si la mochila está llena, vuelve a hablar con el entrenador para cobrar el objeto. El actualizador retira el NPC auxiliar de Ciudad Engobe y conserva los premios pendientes y los ya cobrados. [Tarea #49](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/issues/49).

## 1.6.7

- **Papeleras.** Cada premio de papelera se registra al recogerlo. Si la mochila está llena, el mismo premio queda disponible para otro intento. El actualizador mantiene el reparto de la semilla. [Tarea #43](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/issues/43).

- **Aura Wheel.** Morpeko conserva el ataque al nivel 55 en ambas formas. Se excluye del sorteo por especie y por ejemplar para los demás Pokémon, incluidos los rivales que conservan ataques del equipo original. [Tarea #47](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/issues/47).

- **Schooling.** El juego comprueba los PS de cada Wishiwashi activo al final del turno. Al terminar el combate, la forma banco de Wishiwashi se guarda como forma individual. [Tarea #50](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/issues/50).

- **Combates de grutas.** El motor ya acepta la instrucción que permite shinies. Se repara ese mismo comando en los encuentros de Reshiram y Zekrom al generar o actualizar una ROM.

- **Capturas estáticas y grutas.** El registro Nuzlocke se escribe cuando el combate ya tiene su estructura preparada. Las grutas usan los sprites de seguidores, incluidas las generaciones posteriores a Teselia. El sorteo admite toda la Pokédex según los filtros elegidos. El actualizador incorpora los sprites y conserva el reparto de Pokémon y objetos de la ROM. [Tarea #42](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/issues/42).

## 1.6.6

- **Selector de formas en Ciudad Engobe.** Elige un Pokémon del equipo y su forma entre las de 88 especies, con variantes regionales y cosméticas. El actualizador amplía el NPC de las ROM que ya lo tenían activado. [Tarea #6](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/issues/6).

## 1.6.5

- **Premios de combates opcionales.** Una casilla en Objetos y MT añade un objeto sorteado por semilla tras la primera victoria en 15 retos de personajes míticos. Los premios que no quepan en la mochila quedan pendientes en el Centro Pokémon de Ciudad Engobe. El actualizador conserva los premios de la ROM. [Tarea #39](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/issues/39).

## 1.6.4

- **Pokéstar Studios.** Los Pokémon de alquiler de las películas conservan sus habilidades y EV de guion para que las escenas se puedan resolver como estaban diseñadas.
- **Regalos del público de Pokéstar.** Se sortean al recibirlos, con el mismo conjunto de objetos y filtros que los objetos del suelo. Se mantiene la cantidad del regalo y se evita repetir el último objeto del mismo admirador.

- **Grutas ocultas.** Dos casillas independientes para sortear sus Pokémon y dar a cada gruta un registro de captura Nuzlocke propio.
- **Movimientos por ejemplar.** Sorteo reproducible por semilla y Pokémon para los ataques iniciales y los movimientos por nivel. El Recordador usa el mismo reparto.
- **Pokédex desde el equipo.** Casilla para abrir la ficha de la forma seleccionada y volver al mismo Pokémon con B.

- **Tres habilidades por forma.** Casilla para dar a cada forma dos habilidades normales y una oculta. Las Megas y otras transformaciones emparejan cada habilidad de origen con la correspondiente de su propia ficha. El informe registra las parejas.

- **NPC de cambio de forma.** Casilla para añadir un especialista de Rotom y Deoxys al Centro Pokémon de Ciudad Engobe. Usa los cambios originales tras visitar Ciudad Caolín o Ciudad Esmalte, respectivamente.

- **Objetos al recoger.** Opción para calcular el premio de las recogidas ordinarias visibles y ocultas al interactuar. La semilla fija el resultado de cada ubicación y los reintentos conservan el premio. Los filtros, las MT y las cantidades mantienen sus reglas.

- **Probabilidad shiny configurable.** Elige un denominador par entre 2 y 65.536 o usa la probabilidad original. El generador muestra la probabilidad efectiva por tirada cuando el juego necesita redondearla. Los ajustes importados y las ROM ya aleatorizadas conservan su comportamiento.

- **Eclosión rápida opcional.** Al generar una ROM, puedes hacer que los huevos de medalla eclosionen en un ciclo de pasos. El ritmo normal sigue siendo el predeterminado. El actualizador conserva la opción elegida y el progreso de los huevos ya recogidos.
- **Cartas y megapiedras.** Los dos filtros se pueden ajustar por separado. Al sortear los objetos con megapiedras permitidas, las recogidas compatibles cambian de ubicación sin duplicar la piedra. El informe indica la zona y las coordenadas. Los ajustes anteriores conservan la selección de ambos filtros.
- **Megaevoluciones en la Pokédex.** Pulsa Y en INFO tras capturar la especie para consultar cada ficha Mega y su habilidad de combate. Funciona al generar una ROM o al actualizar una partida con el panel de habilidades.
- **Caramelos Raros seguidos.** Elige la cantidad al seleccionar un Pokémon. La bolsa y el límite de nivel acotan la selección. Se procesa cada nivel con sus movimientos y evoluciones. Cancela con B entre caramelos para conservar los que queden.
- **Regalos de guion.** El sorteo de objetos del mapa también cambia las ocho MT de Teselia y las cinco de Johto. Si ya tienes la MT sorteada, recibes el objeto alternativo que anuncia el juego. El premio de Kate en la Ruta 34 también entra en el sorteo de regalos de personajes. Al actualizar, las entregas ya registradas y el contenido del guardado se conservan.

- **Encuentros estáticos.** Opción Nuzlocke para dar un registro de captura propio a 129 encuentros compatibles. Los ajustes del generador se agrupan en pestañas.
- **Reglas personalizables.** Casillas independientes para evoluciones en solitario, etapa final desde nivel 50, veto de movimientos fulminantes, reemplazo de MT repetidas y tandas de Caramelos Raros. El actualizador conserva las elecciones de la ROM.
- **Filtros de recompensas.** Añade filtros independientes para Repartir Exp. y objetos X, Directo y Protección X en tiendas y premios compatibles. El reparto de los reutilizables cambia ubicaciones compatibles sin generar copias adicionales, incluidos los que vuelven tras un combate. Las gemas y los objetos que se gastan al evolucionar pueden repetirse. Los repartos ya asignados se conservan al actualizar.
- **Reshiram y Zekrom shiny.** Se incorpora la corrección del guion de la Torre Duodraco de Boundless Black 2 v1.0.8. Se conservan las especies sorteadas y la probabilidad shiny elegida. Probado con generación y actualización sobre la base 1.0.1.
- **Grutas ocultas shiny.** Se incorpora la corrección del guion común de las grutas de Boundless Black 2 v1.0.6. Se elimina el bloqueo shiny al generar o actualizar una ROM, conservando el resto de las condiciones del encuentro.
- **Compatibilidad con hardware.** Se incorporan los cambios de la 1.0.4 para el arranque, la experiencia en combate y la salida de la pantalla del equipo. Las tres rutinas se contrastaron con el parche oficial.
- **Guardados interrumpidos.** Se incorpora el manejo de resultados de carga de la 1.0.6. Cuando el juego recupera la copia parcial, también carga los bloques adicionales de Boundless. Conserva el formato de los guardados.
- **Probabilidad shiny de los encuentros.** Se incorpora el cálculo de la 1.0.8 para comprobar el PID después de ajustar su bit alto. Los encuentros compatibles pueden hacer hasta 16 intentos y usan la probabilidad elegida en cada uno. Los casos con shiny obligatorio o prohibido conservan sus reglas.

## 1.6.3

- **MT repetidas.** Si un objeto visible, un objeto oculto, una papelera normal o un regalo compatible va a dar una MT que ya tienes, recibes un objeto al azar del conjunto normal de campo. Se respetan los filtros del sorteo y se conserva la cantidad del premio. También se puede aplicar a una partida empezada mediante el actualizador.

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
- Se amplió el sorteo a 194 recompensas de personajes, como el Mineral Evolutivo y el Casco Dentado. Se conservan las cantidades, las condiciones de entrega, los regalos ya recogidos y las entregas clave de historia. Algunos diálogos aún mencionan el objeto original. El aviso de obtención indica el que recibes.

## 1.5.6

- La Criapokémon reconoce las medallas ya ganadas. Los huevos pendientes se pueden recoger más adelante cuando haya sitio en el equipo.

## 1.5.5

- Se sustituyen Guillotina, Perforador, Fisura y Frío Polar, incluidos los que ya conocían tus Pokémon. Metrónomo también los excluye.

## 1.5.4

- **Pokédex.** Se pueden consultar las descripciones con **INFO** ya abierta. **L** muestra la primera habilidad, **R** la segunda y **L + R** la oculta. **START** vuelve a la lista de habilidades y **SELECT** muestra la descripción de la especie.
- **Pokévial.** Pasa a Objetos clave y conserva las cargas que ya tenía. Sigue visible cuando se vacía y muestra las cargas disponibles y la capacidad.
- Las 119 MT pueden salir como regalos y en objetos visibles, ocultos y papeleras normales. La ubicación fija qué MT puede aparecer. Si ya tienes la MT de una papelera, esta aparece vacía.

## 1.5.3

- Los movimientos de MO, como Vuelo y Buceo, se pueden sustituir al aprender otro ataque y volver a enseñar después.
- Se añadieron las descripciones de las habilidades normales y ocultas de los Pokémon capturados en la Pokédex. Inicialmente se consultaban manteniendo **L**, **R** o **L + R** al entrar en la ficha.
- Se añadió el **Pokévial**. Empieza con una carga, gana otra por medalla hasta llegar a nueve y se rellena en los Centros Pokémon. Cada uso recupera PS, PP y estado de los integrantes del equipo que siguen en pie. Si el equipo está bien, se conserva la carga.

## 1.5.2

- Se restauró la animación del maletín de Bel. Se pueden mirar las tres Poké Balls antes de elegir y se mantiene el sorteo de iniciales de la 1.5.0. La 1.6.0 pasó a fijarlos por semilla.

## 1.5.1

- Se corrigió un segundo fallo de pantalla blanca antes del título, causado por falta de memoria durante el arranque en modo DS. El reparador conserva la semilla y los cambios de la ROM.

## 1.5.0

- Bel empezó a sortear tres iniciales con dos evoluciones por delante al iniciar una partida nueva.
- Desde el nivel 50, los Pokémon salvajes, los de entrenadores y los de encuentros de evento, regalos e intercambios aparecen en su última evolución. Los Pokémon del jugador siguen sus métodos de evolución habituales.
- Se añadieron métodos para evolucionar en solitario. Los intercambios sin objeto pasan a nivel 37, y los que exigían objeto se resuelven subiendo de nivel con él equipado. El Cordón Unión sigue disponible. Se simplificaron otros requisitos, como los de caminar, conocer un ataque y el clima de Sliggoo.

## 1.4.8

- Las 17 tablas de Arceus volvieron al sorteo de objetos. Pueden equiparse a cualquier Pokémon para potenciar los ataques del tipo correspondiente. Se conservó la ubicación de los objetos ya repartidos al actualizar.

## 1.4.7

- La Banda Focus y otros objetos reutilizables, como Globo Helio y Seguro Debilidad, se restauran al terminar el combate. Las gemas se gastan al activarse.
- Se retiraron los objetos de entrenamiento de EV de tiendas, recompensas, objetos del suelo y equipo rival. Se conservaron los que el jugador ya tenía.
- Los objetos exclusivos de legendarios y singulares quedaron fuera del sorteo. Se conservaron sus entregas de historia.

## 1.4.6

- Se quitó la Poké Ball básica del mostrador especial de los 18 Centros Pokémon cuando duplicaba la oferta del mostrador normal. Las Balls especiales siguieron en su surtido local.

## 1.4.5

- El actualizador empezó a buscar espacio libre para guardar los inventarios ampliados, corrigiendo el fallo que se producía cuando el espacio contiguo a las tiendas estaba ocupado.

## 1.4.4

- Los 18 mostradores especiales añadieron Caramelo Raro a 1 ₽ y Cápsula y Parche Habilidad a 15.000 ₽, además del surtido local. La opción de Balls baratas se aplicó a las 26 variedades que se venden por dinero.
- **Rescate tras un wipe total.** Al curar después de quedarse sin combatientes en el equipo y en el PC, se recupera uno y se pierde el siguiente huevo de medalla, incluso si todavía falta ganarla. Se conceden cinco capturas normales en cualquier zona. Huir, fallar una Ball o capturar un shiny no descuenta una. Tras la quinta vuelven los límites para las zonas gastadas, incluidas las usadas durante el rescate.

## 1.4.3

- Se añadió el sorteo de entrenadores por medallas al empezar cada combate. El rival conserva el número de Pokémon y sus niveles. Se puede activar por separado del sorteo de salvajes.
- Los objetos equipados también se pueden sortear por medallas. Al principio salen bayas, desde la segunda medalla entran potenciadores de tipo y desde la quinta entran más objetos de combate. Los puestos sin objeto siguen vacíos.

## 1.4.2

- Se añadió el rescate de un Pokémon al curar si no queda ninguno utilizable en el equipo ni en las 40 cajas. Se prioriza el primero del equipo y, si solo hay candidatos en el PC, se sigue el orden de las cajas. Los huevos quedan fuera.
- El mostrador especial de Ciudad Engobe añadió Caramelo Raro a 1 ₽ y Cápsula y Parche Habilidad a 15.000 ₽. El Caramelo Raro queda sin valor de reventa y la Poké Ball básica se vende en el mostrador normal.

## 1.4.1

- Las reglas Nuzlocke se activan al terminar el tutorial de Bel en la Ruta 19. Perder el primer combate contra el rival permite volver a curar al inicial y la demostración conserva la captura de la ruta.
- Se recupera al inicial si una versión anterior lo dejó a 0 PS, siempre que sea el único Pokémon y aún no se haya completado el tutorial.
- Se corrigió el bloqueo al pulsar **SELECT** en la Pokédex con la lista de hábitats vacía. En ese caso vuelve a la lista de especies.

## 1.4

- Se corrigió el bloqueo al abrir la Pokédex sin especies regionales vistas. En ese caso se abre la lista nacional. Las fichas de especies capturadas muestran sus habilidades normales y oculta tal como quedaron en la ROM.
- Las tiendas cuyo surtido queda vacío al filtrar objetos pasan a vender Poké Balls, Repelentes y Cuerdas Huida. Las demás conservan los artículos permitidos.

## 1.3.2

- Se corrigió el primer fallo de pantalla blanca antes del título. El texto de la Criapokémon podía quedar fuera de la zona que la cabecera del cartucho dejaba leer en modo DS. El reparador actualiza la cabecera y conserva el sorteo.

## 1.3.1

- Se añadió compatibilidad con **Boundless Black 2 v1.0.1**, manteniendo la v1.0. La revisión oficial corrigió un bloqueo al hacer en distinto orden los eventos del Equipo Plasma y Pokéstar. El randomizador conserva esa corrección.

## 1.3

- Se añadió el modo de encuentros salvajes por medallas, inspirado en Pokémon Añil. Se sortea la especie en cada combate de hierba, surf o pesca, según la suma de estadísticas base admitida por las medallas. Se respeta el ajuste de niveles elegido.
- La Criapokémon da un huevo por medalla. Son ocho especies distintas fijadas por la semilla. Los Centros Pokémon comparten el registro y puedes cobrar los premios pendientes cuando tengas espacio, sin gastar la captura de la zona.

## 1.2

- Se incorporaron los filtros separados de habilidades perjudiciales y poco útiles del Universal Pokémon Randomizer ZX, además del filtro para habilidades demasiado fuertes.
- Se protegieron las diez Poké Balls iniciales de Bel al sortear objetos.
- El perfil **Vuestra partida** fija una probabilidad shiny de **1 entre 1.024 por tirada**. Un shiny se puede capturar en una zona gastada. En un combate doble, la excepción se aplica al shiny.
- Se añadió la cláusula de duplicados por familia evolutiva. Huir permite seguir buscando. Capturar al repetido usa la oportunidad normal.

## 1.1

- Se añadió el perfil **Vuestra partida**, el sorteo de los tres iniciales con dos evoluciones por delante y la aleatorización de encuentros fijos, intercambios, habilidades y movimientos por nivel. Cambia la especie que entrega el NPC en un intercambio y se conserva la que pide.
- Se añadieron el sorteo de MT de las tiendas, la compatibilidad de las 119 MT y los filtros de objetos. Los objetos clave y las MO quedaron protegidos.
- Se añadieron las Poké Balls a 1 ₽ sin valor de reventa y el modo sin EV para el jugador y los rivales.
- El Nuzlocke pasó del cuaderno al código del juego. La ROM empezó a aplicar la captura por lugar y las bajas permanentes, usando el espacio de la grabación de Chatot para guardar el registro.
- Se aclararon los nombres de los modos de encuentros con ejemplos de sustitución por zona, global o por puesto. Estos modos fijan el sorteo al generar la ROM. Una cueva puede tener varias tablas de encuentros y compartir un único lugar para el Nuzlocke.

## Versión inicial

- Primer randomizador en español para **Boundless Black 2 v1.0**, ejecutado en el navegador. Permitía personalizar encuentros, entrenadores y niveles, compartir la semilla en un archivo de ajustes y llevar un cuaderno Nuzlocke manual.
