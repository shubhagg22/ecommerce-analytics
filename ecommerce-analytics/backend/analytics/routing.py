from django.urls import re_path
from .consumers import LiveOrderConsumer

websocket_urlpatterns = [
    re_path(r'ws/orders/$', LiveOrderConsumer.as_asgi()),
]
