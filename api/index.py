"""Vercel serverless entrypoint: exposes the Django WSGI app as `app`."""

import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "Fci.settings")

from django.core.wsgi import get_wsgi_application  # noqa: E402

application = get_wsgi_application()

from Fci.bootstrap import ensure_database  # noqa: E402

ensure_database()

app = application
