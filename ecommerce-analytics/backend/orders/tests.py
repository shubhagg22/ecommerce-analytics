from django.test import TestCase
from rest_framework.test import APIClient
from users.models import User
from .models import Category, Product, Customer, Order, OrderItem
from decimal import Decimal


def make_user():
    return User.objects.create_superuser(
        username='admin', email='admin@test.com', password='pass', role='admin'
    )


def make_product(name='Widget', price='999.00'):
    cat, _ = Category.objects.get_or_create(name='Electronics')
    return Product.objects.create(name=name, category=cat, price=Decimal(price), stock=100)


def make_customer():
    return Customer.objects.create(name='Ravi Kumar', email='ravi@test.com', city='Mumbai')


def make_order(customer, product):
    order = Order.objects.create(customer=customer, status='pending', total_amount=product.price)
    OrderItem.objects.create(order=order, product=product, quantity=1, unit_price=product.price)
    return order


class ProductTests(TestCase):

    def setUp(self):
        self.client = APIClient()
        self.user = make_user()
        self.client.force_authenticate(user=self.user)

    def test_list_products(self):
        make_product('Phone')
        make_product('Laptop')
        resp = self.client.get('/api/orders/products/')
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.data['count'], 2)

    def test_create_product(self):
        cat = Category.objects.create(name='Books')
        resp = self.client.post('/api/orders/products/', {
            'name': 'Clean Code', 'category': cat.id, 'price': '499.00', 'stock': 50
        }, format='json')
        self.assertEqual(resp.status_code, 201)
        self.assertTrue(Product.objects.filter(name='Clean Code').exists())

    def test_unauthenticated_blocked(self):
        self.client.force_authenticate(user=None)
        resp = self.client.get('/api/orders/products/')
        self.assertEqual(resp.status_code, 401)


class OrderTests(TestCase):

    def setUp(self):
        self.client = APIClient()
        self.user = make_user()
        self.client.force_authenticate(user=self.user)
        self.product = make_product()
        self.customer = make_customer()

    def test_list_orders(self):
        make_order(self.customer, self.product)
        make_order(self.customer, self.product)
        resp = self.client.get('/api/orders/orders/')
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.data['count'], 2)

    def test_order_has_items(self):
        order = make_order(self.customer, self.product)
        resp = self.client.get(f'/api/orders/orders/{order.id}/')
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(len(resp.data['items']), 1)
        self.assertEqual(resp.data['customer_name'], 'Ravi Kumar')

    def test_filter_by_status(self):
        make_order(self.customer, self.product)
        Order.objects.update(status='delivered')
        resp = self.client.get('/api/orders/orders/?status=delivered')
        self.assertEqual(resp.status_code, 200)
        self.assertGreater(resp.data['count'], 0)

    def test_order_item_subtotal(self):
        order = make_order(self.customer, self.product)
        item = order.items.first()
        self.assertEqual(item.subtotal, Decimal('999.00'))
