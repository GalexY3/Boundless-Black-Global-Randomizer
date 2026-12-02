# Boundless Black Global Randomizer

Randomizador para **Boundless Black 2 v1.0.1**. Genera una ROM con tu semilla y tus ajustes desde el navegador.

[Descargar el randomizador 1.6.2](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/releases/download/v1.6.2/randomizador-1.6.2.zip) · [Ver publicaciones](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/releases) · [Historial de cambios](CHANGELOG.md)

## Empezar una partida

1. Descarga y descomprime el ZIP.
2. Abre `Randomizador-Boundless.html` en tu navegador y selecciona tu copia de **Boundless Black 2 v1.0.1**.
3. Elige la semilla y los ajustes, genera la ROM y abre el archivo `.nds` resultante en melonDS.

Para compartir una semilla, exporta los ajustes y pásale el archivo a tu amigo. Usad la misma versión del randomizador y la misma ROM de partida.

Si ya tienes una partida y quieres actualizarla, abre `actualizar.html` y sigue las instrucciones de `LEEME.txt`. El ZIP contiene la herramienta y sus instrucciones. Cada jugador aporta su propia ROM.

## Qué cambia en cada encuentro

| Ajuste | Cómo funciona en 1.6.2 |
| --- | --- |
| Salvajes y entrenadores | El modo por medallas sortea el equipo o la especie al iniciar el combate. Los modos de reparto fijo hacen el sorteo al generar la ROM. |
| Habilidades, ataques por nivel y compatibilidad de MT | Si activas estos ajustes, cada especie o forma recibe su reparto al generar la ROM. Sus ejemplares comparten ese reparto. |
| Objetos del mapa | El sorteo fija el objeto de cada ubicación al generar la ROM. La opción de sortear al recoger está en discusión en la [tarea sobre objetos dinámicos](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/issues/12). |

El modo dinámico decide **cuándo** se sortea. El modo por ejemplar decide **qué Pokémon comparten el resultado**. Un salvaje puede salir de un encuentro dinámico y tener las mismas ranuras de habilidad que otro ejemplar de su especie.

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
