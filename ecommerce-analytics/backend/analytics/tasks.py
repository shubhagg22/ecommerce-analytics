import random
from decimal import Decimal
from celery import shared_task
from faker import Faker
from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer
from django.utils import timezone

fake = Faker('en_IN')


def _do_seed(num_customers=60, num_products=30, num_orders=300):
    """Pure function — can be called directly or via Celery task."""
    from orders.models import Category, Product, Customer, Order, OrderItem

    categories = []
    for name in ['Electronics', 'Clothing', 'Books', 'Home & Kitchen', 'Sports', 'Beauty']:
        cat, _ = Category.objects.get_or_create(name=name)
        categories.append(cat)

    products = []
    for _ in range(num_products):
        p = Product.objects.create(
            name=fake.catch_phrase()[:80],
            category=random.choice(categories),
            price=Decimal(str(round(random.uniform(99, 9999), 2))),
            stock=random.randint(0, 500),
        )
        products.append(p)

    customers = []
    for _ in range(num_customers):
        try:
            c = Customer.objects.create(
                name=fake.name(),
                email=fake.unique.email(),
                city=fake.city(),
                country='India',
            )
            customers.append(c)
        except Exception:
            pass

    if not customers:
        customers = list(Customer.objects.all())

    statuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled']
    weights  = [0.10,       0.15,          0.20,      0.45,         0.10]

    for _ in range(num_orders):
        customer = random.choice(customers)
        selected = random.sample(products, k=random.randint(1, 4))
        items_data = [
            {'product': p, 'quantity': random.randint(1, 5), 'unit_price': p.price}
            for p in selected
        ]
        total    = sum(i['quantity'] * i['unit_price'] for i in items_data)
        days_ago = random.randint(0, 90)
        created  = timezone.now() - timezone.timedelta(days=days_ago)

        order = Order(
            customer=customer,
            status=random.choices(statuses, weights=weights)[0],
            total_amount=total,
        )
        order.save()
        # Manually set created_at after save (auto_now_add blocks direct set)
        Order.objects.filter(pk=order.pk).update(created_at=created)

        for item in items_data:
            OrderItem.objects.create(order=order, **item)

    return f"Seeded: {len(customers)} customers, {len(products)} products, {num_orders} orders."


@shared_task
def seed_database(num_customers=60, num_products=30, num_orders=300):
    return _do_seed(num_customers, num_products, num_orders)


def _broadcast_order(order_id):
    from orders.models import Order
    try:
        order = Order.objects.select_related('customer').get(pk=order_id)
        channel_layer = get_channel_layer()
        async_to_sync(channel_layer.group_send)(
            'live_orders',
            {
                'type': 'order_update',
                'data': {
                    'id': order.id,
                    'customer': order.customer.name,
                    'status': order.status,
                    'amount': float(order.total_amount),
                    'created_at': order.created_at.isoformat(),
                },
            },
        )
    except Exception:
        pass


@shared_task
def broadcast_new_order(order_id):
    _broadcast_order(order_id)


@shared_task
def simulate_live_order():
    """Creates a random new order and broadcasts it via WebSocket."""
    from orders.models import Product, Customer, Order, OrderItem

    customers = list(Customer.objects.order_by('?')[:20])
    products  = list(Product.objects.order_by('?')[:20])
    if not customers or not products:
        return "No data to simulate — run seed first."

    customer = random.choice(customers)
    selected = random.sample(products, k=random.randint(1, 3))
    items_data = [
        {'product': p, 'quantity': random.randint(1, 3), 'unit_price': p.price}
        for p in selected
    ]
    total = sum(i['quantity'] * i['unit_price'] for i in items_data)

    order = Order.objects.create(customer=customer, status='pending', total_amount=total)
    for item in items_data:
        OrderItem.objects.create(order=order, **item)

    _broadcast_order(order.id)
    return f"Simulated order #{order.id} for {customer.name}"
