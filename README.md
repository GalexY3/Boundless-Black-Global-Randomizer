# Boundless Black Global Randomizer

Randomizador para **Boundless Black 2 v1.0.1**. Genera una ROM con tu semilla y tus ajustes desde el navegador.

[Descargar el randomizador 1.6.2](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/releases/download/v1.6.2/randomizador-1.6.2.zip) · [Ver publicaciones](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/releases) · [Historial de cambios](CHANGELOG.md)

## Empezar una partida

1. Descarga y descomprime el ZIP.
2. Abre `Randomizador-Boundless.html` en tu navegador y selecciona tu copia de **Boundless Black 2 v1.0.1**.
3. Elige la semilla y los ajustes, genera la ROM y abre el archivo `.nds` resultante en melonDS.

Para compartir una semilla, exporta los ajustes y pásale el archivo a tu amigo. Usad la misma versión del randomizador y la misma ROM de partida.

Si ya tienes una partida y quieres actualizarla, abre `actualizar.html` y sigue las instrucciones de `LEEME.txt`. El ZIP contiene la herramienta y sus instrucciones. Cada jugador aporta su propia ROM.

## Colaborar desde Codex

1. Acepta la invitación de GitHub con tu propia cuenta.
2. Clona el repositorio y abre la carpeta `Boundless-Black-Global-Randomizer` como proyecto en Codex.

   ```sh
   git clone https://github.com/GalexY3/Boundless-Black-Global-Randomizer.git
   ```

3. Consulta el [tablón de tareas](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/issues/1) y asígnate la issue antes de crear tu rama. Edita el HTML, ábrelo en el navegador y prueba con una copia de tu ROM. Git ignora la carpeta `local/`, donde puedes guardar tus archivos de prueba.
4. Sube la rama con tu cuenta de GitHub y abre un pull request contra `main`. Escribe `Closes #N` en la descripción con el número de la issue.

| Archivo | Para qué sirve |
| --- | --- |
| `Randomizador-Boundless.html` | Generar una ROM con semilla y ajustes |
| `actualizar.html` | Aplicar cambios a una ROM ya randomizada |
| `arranque.html`, `reparar.html`, `diagnostico.html` | Herramientas de arranque, reparación y diagnóstico |
| `nativo/` | Código ARM del radar de captura, sus indicadores y las megas de entrenadores |

Para editar el radar del Holomisor, ejecuta `python nativo/compilar-radar.py` con las herramientas de LLVM accesibles desde la terminal. El script integra el radar en ambos HTML principales. `AGENTS.md` recoge las indicaciones del proyecto para Codex.
