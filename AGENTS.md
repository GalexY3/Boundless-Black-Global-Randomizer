# Boundless Black Global Randomizer

## Arquitectura y archivos
- Generación y actualización: `Randomizador-Boundless.html` y `actualizar.html` (funcionan en local sin servidor).
- Código nativo ARM (radar, megas, IA): `nativo/`. Recompilar radar: `python nativo/compilar-radar.py`.
- Pruebas de IA: `simulador/` y `nativo/pruebas-showdown.md`.
- Ejecutable Windows (.NET 8): `windows/` (`dotnet publish windows/BoundlessRandomizer.csproj -c Release -o dist/windows-x64`).

## Reglas de eficiencia (importante)
- **No leas archivos grandes completos** (`Randomizador-Boundless.html`, `actualizar.html`, `README*.md`, `CHANGELOG.md`). Usa búsqueda dirigida por función o sección.
- **Ignora siempre** `local/` (ROMs, `.sav`, estados de emulador) y `dist/`. Nunca los incluyas en commits ni publicaciones.
- **No consultes GitHub, ni crees PRs, ni edites `CHANGELOG.md` / `README*.md`** salvo que el usuario lo pida explícitamente al cerrar la tarea.

## Reglas de desarrollo
- **Paridad:** Al integrar una regla final del juego, comprueba si aplica a `Randomizador-Boundless.html` y `actualizar.html`. Al actualizar, conserva semilla, ajustes y repartos fijados salvo indicación expresa.
- **Cambios opcionales:** Toda nueva regla de jugabilidad debe tener ajuste explícito y quedar desactivada por defecto en todos los perfiles y en el actualizador, salvo indicación contraria.
- **Validación:** Prueba siempre sobre copias en `local/`. En el actualizador, valida cargando el guardado normal con **Continuar** en melonDS.
