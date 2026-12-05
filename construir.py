"""Genera Randomizador-Boundless.html y actualizar.html a partir de fuente/.

Los dos HTML siguen siendo archivos autónomos: el JavaScript se incrusta en una
única etiqueta <script> para que funcionen con file:// sin servidor.

    python construir.py              # regenera los dos HTML
    python construir.py --comprobar  # falla si algún HTML no coincide con fuente/
"""
import argparse
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent
FUENTE = RAIZ / "fuente"
MARCA = b"/*@@SCRIPT@@*/"

COMUN = [
    "comun/01-idioma.js",
    "comun/02-datos.js",
    "comun/03-base.js",
    "comun/04-salvajes-y-entrenadores.js",
    "comun/05-rom.js",
    "comun/06-datos-personales.js",
    "comun/07-equipo-y-movimientos.js",
    "comun/08-eventos-y-regalos.js",
    "comun/09-objetos-y-tiendas.js",
    "comun/10-nuzlocke-y-compatibilidad.js",
    "comun/11-centros-pokemon.js",
    "comun/12-pokedex.js",
    "comun/13-codigo-nativo.js",
    "comun/14-pokevial-y-textos.js",
    "comun/15-mt-de-campo.js",
    "comun/16-caramelos-y-megas.js",
    "comun/17-combate.js",
]

# El orden importa: las declaraciones const/let se evalúan en este orden y
# setupLanguage() (en comun/01-idioma.js) necesita UI_SPANISH de la página.
PAGINAS = {
    "Randomizador-Boundless.html": (
        "generador/pagina.html",
        ["generador/textos-interfaz.js", *COMUN,
         "generador/capturas-estaticas.js",
         "generador/objetos-de-campo-dinamicos.js",
         "generador/generar.js",
         "generador/interfaz.js",
         "generador/cuaderno-nuzlocke.js"],
    ),
    "actualizar.html": (
        "actualizador/pagina.html",
        ["actualizador/textos-interfaz.js", *COMUN,
         "actualizador/mejoras.js",
         "actualizador/actualizar.js"],
    ),
}

CABECERA = (b"\n// Archivo generado por construir.py a partir de fuente/. "
            b"Edita fuente/ y ejecuta: python construir.py\n")


def leer(relativa):
    return (FUENTE / relativa).read_bytes()


def construir(plantilla, modulos):
    html = leer(plantilla)
    if html.count(MARCA) != 1:
        raise ValueError(f"{plantilla}: se esperaba una marca {MARCA.decode()}")
    partes = []
    for modulo in modulos:
        codigo = leer(modulo)
        if b"</script" in codigo.lower():
            raise ValueError(f"{modulo}: no puede contener </script")
        partes.append(codigo if codigo.endswith(b"\n") else codigo + b"\n")
    return html.replace(MARCA, CABECERA + b"\n".join(partes))


def comprobar_listados():
    listados = {m for _, modulos in PAGINAS.values() for m in modulos}
    sobrantes = sorted(p.relative_to(FUENTE).as_posix() for p in FUENTE.rglob("*.js")
                       if p.relative_to(FUENTE).as_posix() not in listados)
    if sobrantes:
        raise ValueError("Módulos sin incluir en construir.py: " + ", ".join(sobrantes))


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--comprobar", action="store_true",
                        help="no escribe nada; falla si algún HTML está desactualizado")
    args = parser.parse_args()
    comprobar_listados()
    desfasados = []
    for destino, (plantilla, modulos) in PAGINAS.items():
        salida = construir(plantilla, modulos)
        ruta = RAIZ / destino
        if ruta.exists() and ruta.read_bytes() == salida:
            continue
        if args.comprobar:
            desfasados.append(destino)
        else:
            ruta.write_bytes(salida)
            print(f"Actualizado {destino}")
    if desfasados:
        print("Desactualizados respecto a fuente/: " + ", ".join(desfasados), file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
