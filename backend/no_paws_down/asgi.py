"""
ASGI config for no_paws_down project.
"""

import os

from django.core.asgi import get_asgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'no_paws_down.settings')

application = get_asgi_application()

