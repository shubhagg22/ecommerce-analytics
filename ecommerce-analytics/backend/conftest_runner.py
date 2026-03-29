"""Test runner helper — sets up Django with in-memory SQLite for CI."""
import os
import sys
import django
from django.conf import settings
from datetime import timedelta


def run_tests():
    settings.configure(
        DATABASES={'default': {'ENGINE': 'django.db.backends.sqlite3', 'NAME': ':memory:'}},
        INSTALLED_APPS=[
            'django.contrib.admin', 'django.contrib.auth', 'django.contrib.contenttypes',
            'django.contrib.sessions', 'django.contrib.messages', 'django.contrib.staticfiles',
            'rest_framework', 'rest_framework_simplejwt', 'corsheaders', 'django_filters',
            'channels', 'django_celery_beat', 'analytics', 'orders', 'users',
        ],
        MIDDLEWARE=[
            'django.contrib.sessions.middleware.SessionMiddleware',
            'django.middleware.common.CommonMiddleware',
            'django.contrib.auth.middleware.AuthenticationMiddleware',
            'django.contrib.messages.middleware.MessageMiddleware',
        ],
        AUTH_USER_MODEL='users.User',
        CHANNEL_LAYERS={'default': {'BACKEND': 'channels.layers.InMemoryChannelLayer'}},
        CACHES={'default': {'BACKEND': 'django.core.cache.backends.locmem.LocMemCache'}},
        CELERY_BROKER_URL='memory://',
        CELERY_RESULT_BACKEND='cache+memory://',
        REST_FRAMEWORK={
            'DEFAULT_AUTHENTICATION_CLASSES': ['rest_framework_simplejwt.authentication.JWTAuthentication'],
            'DEFAULT_PERMISSION_CLASSES': ['rest_framework.permissions.IsAuthenticated'],
            'DEFAULT_FILTER_BACKENDS': [
                'django_filters.rest_framework.DjangoFilterBackend',
                'rest_framework.filters.OrderingFilter',
            ],
            'DEFAULT_PAGINATION_CLASS': 'rest_framework.pagination.PageNumberPagination',
            'PAGE_SIZE': 20,
        },
        ROOT_URLCONF='core.urls',
        SECRET_KEY='test-secret-key-not-for-production',
        DEBUG=True,
        CORS_ALLOW_ALL_ORIGINS=True,
        SIMPLE_JWT={
            'ACCESS_TOKEN_LIFETIME': timedelta(hours=1),
            'REFRESH_TOKEN_LIFETIME': timedelta(days=7),
        },
        TEMPLATES=[{
            'BACKEND': 'django.template.backends.django.DjangoTemplates',
            'DIRS': [],
            'APP_DIRS': True,
            'OPTIONS': {'context_processors': [
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ]},
        }],
        DEFAULT_AUTO_FIELD='django.db.models.BigAutoField',
        STATIC_URL='/static/',
        USE_TZ=True,
    )
    django.setup()

    from django.test.utils import get_runner
    TestRunner = get_runner(settings)
    runner = TestRunner(verbosity=2)
    failures = runner.run_tests(['users', 'orders', 'analytics'])
    sys.exit(bool(failures))


if __name__ == '__main__':
    run_tests()
