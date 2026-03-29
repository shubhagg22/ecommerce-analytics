from django.db.models import Sum, Count, Avg
from django.db.models.functions import TruncDay, TruncMonth
from django.utils import timezone
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from datetime import timedelta
from orders.models import Order, Product, Customer


class KPISummaryView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        now = timezone.now()
        thirty_days_ago = now - timedelta(days=30)
        sixty_days_ago = now - timedelta(days=60)

        current = Order.objects.filter(created_at__gte=thirty_days_ago)
        previous = Order.objects.filter(created_at__gte=sixty_days_ago, created_at__lt=thirty_days_ago)

        current_revenue = float(current.aggregate(total=Sum('total_amount'))['total'] or 0)
        previous_revenue = float(previous.aggregate(total=Sum('total_amount'))['total'] or 1)
        revenue_change = round((current_revenue - previous_revenue) / previous_revenue * 100, 1)

        current_orders = current.count()
        previous_orders = max(previous.count(), 1)
        orders_change = round((current_orders - previous_orders) / previous_orders * 100, 1)

        current_customers = Customer.objects.filter(joined_at__gte=thirty_days_ago).count()
        previous_customers = max(Customer.objects.filter(joined_at__gte=sixty_days_ago, joined_at__lt=thirty_days_ago).count(), 1)
        customers_change = round((current_customers - previous_customers) / previous_customers * 100, 1)

        avg_order = float(current.aggregate(avg=Avg('total_amount'))['avg'] or 0)

        return Response({
            'revenue': {'value': current_revenue, 'change': revenue_change},
            'orders': {'value': current_orders, 'change': orders_change},
            'customers': {'value': current_customers, 'change': customers_change},
            'avg_order_value': {'value': round(avg_order, 2), 'change': 0},
        })


class RevenueChartView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        period = request.query_params.get('period', 'daily')
        days = int(request.query_params.get('days', 30))
        since = timezone.now() - timedelta(days=days)

        trunc = TruncDay if period == 'daily' else TruncMonth
        data = (
            Order.objects
            .filter(created_at__gte=since, status__in=['delivered', 'shipped', 'processing'])
            .annotate(date=trunc('created_at'))
            .values('date')
            .annotate(revenue=Sum('total_amount'), count=Count('id'))
            .order_by('date')
        )
        return Response([{
            'date': d['date'].strftime('%Y-%m-%d'),
            'revenue': float(d['revenue']),
            'orders': d['count'],
        } for d in data])


class TopProductsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        limit = int(request.query_params.get('limit', 10))
        data = (
            Product.objects
            .annotate(
                total_sold=Sum('orderitem__quantity'),
                total_revenue=Sum('orderitem__unit_price'),
            )
            .filter(total_sold__isnull=False)
            .order_by('-total_revenue')[:limit]
        )
        return Response([{
            'id': p.id,
            'name': p.name,
            'total_sold': p.total_sold,
            'total_revenue': float(p.total_revenue or 0),
        } for p in data])


class OrderStatusDistributionView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        data = Order.objects.values('status').annotate(count=Count('id'))
        return Response([{'status': d['status'], 'count': d['count']} for d in data])


class RecentOrdersView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        orders = (
            Order.objects
            .select_related('customer')
            .order_by('-created_at')[:10]
        )
        return Response([{
            'id': o.id,
            'customer': o.customer.name,
            'status': o.status,
            'amount': float(o.total_amount),
            'created_at': o.created_at.isoformat(),
        } for o in orders])
