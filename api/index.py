"""Vercel serverless entrypoint: exposes the Django WSGI app as `app`.

vercel.json rewrites /api/*, /fci/* and /admin/* to this function and passes
the originally requested path in the `__path` query parameter, because the
function otherwise sees its own path (/api/index). `app` restores it.
"""

import os
import sys
from pathlib import Path
from urllib.parse import parse_qsl, urlencode

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "Fci.settings")

from django.core.wsgi import get_wsgi_application  # noqa: E402

application = get_wsgi_application()

from Fci.bootstrap import ensure_database  # noqa: E402

ensure_database()

PATH_PARAM = "__path"


def app(environ, start_response):
    query = parse_qsl(environ.get("QUERY_STRING", ""), keep_blank_values=True)
    original = [value for key, value in query if key == PATH_PARAM]
    if original:
        environ["PATH_INFO"] = "/" + original[-1].lstrip("/")
        environ["QUERY_STRING"] = urlencode([(k, v) for k, v in query if k != PATH_PARAM])
    return application(environ, start_response)
