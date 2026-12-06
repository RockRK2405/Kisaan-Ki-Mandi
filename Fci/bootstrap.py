"""Cold-start database preparation for serverless deployments."""

import logging
import os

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
    ensure_superuser()


def ensure_superuser():
    """Create the Django admin account from DJANGO_SUPERUSER_* env vars if it does not exist."""
    username = os.getenv("DJANGO_SUPERUSER_USERNAME", "").strip()
    password = os.getenv("DJANGO_SUPERUSER_PASSWORD", "")
    if not username or not password:
        return
    try:
        from django.contrib.auth import get_user_model

        User = get_user_model()
        if not User.objects.filter(username=username).exists():
            User.objects.create_superuser(
                username=username,
                email=os.getenv("DJANGO_SUPERUSER_EMAIL", "").strip(),
                password=password,
            )
            logger.info("Created admin account %s", username)
    except Exception:  # pragma: no cover
        logger.exception("Admin account bootstrap failed")
