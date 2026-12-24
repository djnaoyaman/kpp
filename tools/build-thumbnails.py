"""Compatibility entrypoint; accepts only reviewed alpha assets."""
from pathlib import Path
import subprocess,sys
subprocess.run(['node',str(Path(__file__).with_suffix('.cjs')),*sys.argv[1:]],check=True)
