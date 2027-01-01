"""Backward-compatible entry point for the 1.7.49 experiments."""
from pathlib import Path
import runpy

if __name__ == '__main__':
    runpy.run_path(str(Path(__file__).with_name('evaluar-reto.py')), init_globals={'SERIES': 49})
