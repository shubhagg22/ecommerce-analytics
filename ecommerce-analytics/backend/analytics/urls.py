from django.urls import path
from .views import (
    KPISummaryView, RevenueChartView, TopProductsView,
    OrderStatusDistributionView, RecentOrdersView
)

urlpatterns = [
    path('kpi/', KPISummaryView.as_view()),
    path('revenue/', RevenueChartView.as_view()),
    path('top-products/', TopProductsView.as_view()),
    path('order-status/', OrderStatusDistributionView.as_view()),
    path('recent-orders/', RecentOrdersView.as_view()),
]
