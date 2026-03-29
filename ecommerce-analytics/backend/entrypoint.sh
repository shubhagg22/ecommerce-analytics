#!/bin/sh
set -e

echo "==> Waiting for PostgreSQL..."
until python -c "
import psycopg2, os, sys
try:
    psycopg2.connect(
        dbname=os.environ['DB_NAME'],
        user=os.environ['DB_USER'],
        password=os.environ['DB_PASSWORD'],
        host=os.environ['DB_HOST'],
        port=os.environ.get('DB_PORT','5432')
    )
    sys.exit(0)
except Exception:
    sys.exit(1)
" 2>/dev/null; do
    echo "   postgres not ready, waiting..."
    sleep 2
done
echo "==> PostgreSQL is ready."

echo "==> Running migrations..."
python manage.py migrate --noinput

echo "==> Collecting static files..."
python manage.py collectstatic --noinput --clear

echo "==> Creating superuser (if not exists)..."
python manage.py shell -c "
from users.models import User
if not User.objects.filter(email='admin@demo.com').exists():
    User.objects.create_superuser(username='admin', email='admin@demo.com', password='admin1234', role='admin')
    print('  Superuser created: admin@demo.com / admin1234')
else:
    print('  Superuser already exists.')
"

echo "==> Seeding database with fake data..."
python manage.py shell -c "
from orders.models import Order
if Order.objects.count() == 0:
    from analytics.tasks import _do_seed
    result = _do_seed(60, 30, 300)
    print(' ', result)
else:
    print('  Database already seeded (' + str(Order.objects.count()) + ' orders), skipping.')
"

echo "==> Starting application server..."
exec "\$@"
