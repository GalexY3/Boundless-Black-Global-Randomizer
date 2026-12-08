# Boundless Black Global Randomizer

- Abre `Randomizador-Boundless.html` para generar una ROM nueva o `actualizar.html` para actualizar una existente. Los HTML funcionan sin servidor ni instalación.
- Revisa los dos HTML cuando cambies una regla del juego. Comprueba si hay que aplicar el mismo cambio a las partidas nuevas y a las existentes. Al actualizar, conserva la semilla, los ajustes y los repartos ya fijados salvo que el cambio los afecte expresamente.
- Los cambios de jugabilidad deben ser opcionales en el randomizador. Añade un ajuste explícito y deja las opciones nuevas desactivadas por defecto en todos los perfiles y en el actualizador, salvo indicación del usuario.
- Los fuentes ARM del radar y de las megas están en `nativo/`. Los HTML llevan el código de los parches integrado. `nativo/compilar-radar.py` recompila e integra el radar del Holomisor.
- Usa `local/` para las ROM, partidas guardadas, estados de emulador y exportaciones privadas. Mantén esos archivos fuera de los commits y de las publicaciones.
- Prueba con una ROM y un guardado de copia. Para comprobar un cambio en el actualizador, carga el guardado normal con **Continuar** en melonDS.
- Consulta el [tablón de tareas](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/issues/1) antes de empezar. Usa la issue existente, revisa quién la tiene asignada y enlázala desde el pull request.
- Anota los cambios que afecten a los jugadores en `CHANGELOG.md` y actualiza el README cuando cambien las opciones. Abre un pull request desde una rama de trabajo e intégralo en `main` salvo indicación del usuario.
