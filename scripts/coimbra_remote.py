"""Local configuration for the optional private catalogue tools."""

import os
from pathlib import Path


LOCAL_TARGET = Path(__file__).resolve().parents[1] / "coimbra-ssh.local"


def ssh_target():
    """Return one SSH destination, never extra command-line arguments."""
    target = os.environ.get("COIMBRA_SSH_TARGET")
    if target is None and LOCAL_TARGET.is_file():
        target = LOCAL_TARGET.read_text(encoding="utf-8").strip()
    if not target or target.startswith("-") or any(c.isspace() for c in target):
        raise SystemExit("Set COIMBRA_SSH_TARGET or put one SSH host alias in coimbra-ssh.local")
    return target
