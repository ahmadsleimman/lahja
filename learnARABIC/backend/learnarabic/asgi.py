"""
ASGI config for learnarabic project.

It exposes the ASGI callable as a module-level variable named ``application``.

For more information on this file, see
https://docs.djangoproject.com/en/4.2/howto/deployment/asgi/
"""

import os
from django.core.asgi import get_asgi_application
from channels.routing import ProtocolTypeRouter, URLRouter
from channels.auth import AuthMiddlewareStack
from channels.security.websocket import AllowedHostsOriginValidator

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'learnarabic.settings')

django_asgi_app = get_asgi_application()

# Import routing after Django setup
from apps.ai_features import routing as ai_routing
from apps.tutoring import routing as tutoring_routing

application = ProtocolTypeRouter({
    "http": django_asgi_app,
    "websocket": AllowedHostsOriginValidator(
        AuthMiddlewareStack(
            URLRouter([
                *ai_routing.websocket_urlpatterns,
                *tutoring_routing.websocket_urlpatterns,
            ])
        )
    ),
})