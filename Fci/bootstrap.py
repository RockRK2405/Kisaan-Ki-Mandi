"""Cold-start database preparation for serverless deployments."""

import logging

from django.conf import settings
from django.core.management import call_command

logger = logging.getLogger("Fci_App")
_done = False


def ensure_database():
    """Apply migrations and seed demo data once per process when enabled."""
    global _done
    if _done or not settings.AUTO_MIGRATE:
        return
    _done = True
    try:
        call_command("migrate", interactive=False, verbosity=0)
        if settings.SEED_DEMO:
            call_command("seed_demo", verbosity=0)
    except Exception:  # pragma: no cover - logged for the platform logs
        logger.exception("Database bootstrap failed")
