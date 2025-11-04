"""
WSGI config for no_paws_down project.
"""

import os

from django.core.wsgi import get_wsgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'no_paws_down.settings')

application = get_wsgi_application()

