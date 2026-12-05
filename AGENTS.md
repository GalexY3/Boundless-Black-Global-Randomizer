# Boundless Black Global Randomizer

- Abre `Randomizador-Boundless.html` para generar una ROM nueva o `actualizar.html` para actualizar una existente. Los HTML funcionan sin servidor ni instalación.
- El JavaScript de los dos HTML se edita en `fuente/`: `fuente/comun/` lo comparten ambos, `fuente/generador/` y `fuente/actualizador/` son propios de cada página (con su marcado en `pagina.html`). Tras cada cambio ejecuta `python construir.py` y commitea también los HTML generados; `python construir.py --comprobar` falla si no coinciden. No edites los HTML generados a mano.
- Revisa el generador y el actualizador cuando cambies una regla del juego. Comprueba si hay que aplicar el mismo cambio a las partidas nuevas y a las existentes. Al actualizar, conserva la semilla, los ajustes y los repartos ya fijados salvo que el cambio los afecte expresamente.
- Los fuentes ARM del radar y de las megas están en `nativo/`. Los HTML llevan el código de los parches integrado. `nativo/compilar-radar.py`, `compilar-mt-repetidas.py` y `compilar-caramelos-raros.py` recompilan el código nativo, lo escriben en `fuente/comun/` y regeneran los HTML. El resultado depende de la versión de LLVM: comprueba el diff de los blobs antes de commitearlo.
- Usa `local/` para las ROM, partidas guardadas, estados de emulador y exportaciones privadas. Mantén esos archivos fuera de los commits y de las publicaciones.
- Prueba con una ROM y un guardado de copia. Para comprobar un cambio en el actualizador, carga el guardado normal con **Continuar** en melonDS.
- Consulta el [tablón de tareas](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/issues/1) antes de empezar. Usa la issue existente, revisa quién la tiene asignada y enlázala desde el pull request.
- Anota los cambios que afecten a los jugadores en `CHANGELOG.md` y abre un pull request desde una rama de trabajo.
