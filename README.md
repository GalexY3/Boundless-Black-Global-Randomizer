# Boundless Black Global Randomizer

Randomizador para **Boundless Black 2 v1.0.1**. Genera una ROM con tu semilla y tus ajustes desde el navegador.

[Descargar el randomizador 1.6.2](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/releases/download/v1.6.2/randomizador-1.6.2.zip) · [Ver publicaciones](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/releases) · [Historial de cambios](CHANGELOG.md)

## Empezar una partida

1. Descarga y descomprime el ZIP.
2. Abre `Randomizador-Boundless.html` en tu navegador y selecciona tu copia de **Boundless Black 2 v1.0.1**.
3. Elige la semilla y los ajustes, genera la ROM y abre el archivo `.nds` resultante en melonDS.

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
