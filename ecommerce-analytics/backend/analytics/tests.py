from django.test import TestCase
from rest_framework.test import APIClient
from users.models import User
from orders.models import Category, Product, Customer, Order, OrderItem
from decimal import Decimal


def seed_test_data():
    cat, _ = Category.objects.get_or_create(name='Electronics')
    p1 = Product.objects.create(name='Phone', category=cat, price=Decimal('9999'), stock=10)
    p2 = Product.objects.create(name='Laptop', category=cat, price=Decimal('49999'), stock=5)
    c1 = Customer.objects.create(name='Alice', email='alice@test.com', city='Delhi')
    c2 = Customer.objects.create(name='Bob', email='bob@test.com', city='Mumbai')
    for customer, product, status in [
        (c1, p1, 'delivered'), (c1, p2, 'shipped'),
        (c2, p1, 'pending'), (c2, p2, 'cancelled'),
    ]:
        order = Order.objects.create(
            customer=customer, status=status, total_amount=product.price
        )
        OrderItem.objects.create(order=order, product=product, quantity=1, unit_price=product.price)
    return p1, p2, c1, c2


class AnalyticsAPITests(TestCase):

    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_superuser(
            username='admin', email='admin@test.com', password='pass', role='admin'
        )
        self.client.force_authenticate(user=self.user)
        seed_test_data()

    def test_kpi_endpoint(self):
        resp = self.client.get('/api/analytics/kpi/')
        self.assertEqual(resp.status_code, 200)
        for key in ['revenue', 'orders', 'customers', 'avg_order_value']:
            self.assertIn(key, resp.data)
        self.assertIn('value', resp.data['revenue'])
        self.assertIn('change', resp.data['revenue'])

    def test_revenue_chart_endpoint(self):
        resp = self.client.get('/api/analytics/revenue/?period=daily&days=30')
        self.assertEqual(resp.status_code, 200)
        self.assertIsInstance(resp.data, list)
        if resp.data:
            self.assertIn('date', resp.data[0])
            self.assertIn('revenue', resp.data[0])
            self.assertIn('orders', resp.data[0])

    def test_top_products_endpoint(self):
        resp = self.client.get('/api/analytics/top-products/?limit=5')
        self.assertEqual(resp.status_code, 200)
        self.assertIsInstance(resp.data, list)
        self.assertLessEqual(len(resp.data), 5)
        if resp.data:
            self.assertIn('name', resp.data[0])
            self.assertIn('total_revenue', resp.data[0])

    def test_order_status_distribution(self):
        resp = self.client.get('/api/analytics/order-status/')
        self.assertEqual(resp.status_code, 200)
        statuses = [d['status'] for d in resp.data]
        self.assertIn('delivered', statuses)
        self.assertIn('pending', statuses)

    def test_recent_orders_endpoint(self):
        resp = self.client.get('/api/analytics/recent-orders/')
        self.assertEqual(resp.status_code, 200)
        self.assertIsInstance(resp.data, list)
        self.assertLessEqual(len(resp.data), 10)
        if resp.data:
            for key in ['id', 'customer', 'status', 'amount', 'created_at']:
                self.assertIn(key, resp.data[0])

    def test_analytics_requires_auth(self):
        self.client.force_authenticate(user=None)
        for url in [
            '/api/analytics/kpi/',
            '/api/analytics/revenue/',
            '/api/analytics/top-products/',
            '/api/analytics/order-status/',
            '/api/analytics/recent-orders/',
        ]:
            resp = self.client.get(url)
            self.assertEqual(resp.status_code, 401, msg=f"{url} should require auth")


class SeedTaskTests(TestCase):

    def test_seed_function_creates_data(self):
        from analytics.tasks import _do_seed
        from orders.models import Order, Product, Customer
        result = _do_seed(num_customers=5, num_products=5, num_orders=10)
        self.assertIn('Seeded', result)
        self.assertGreater(Order.objects.count(), 0)
        self.assertGreater(Product.objects.count(), 0)
        self.assertGreater(Customer.objects.count(), 0)

    def test_simulate_live_order_creates_order(self):
        from analytics.tasks import _do_seed, simulate_live_order
        from orders.models import Order
        _do_seed(5, 5, 0)
        before = Order.objects.count()
        simulate_live_order()
        self.assertEqual(Order.objects.count(), before + 1)
