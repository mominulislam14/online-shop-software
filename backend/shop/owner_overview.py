from decimal import Decimal

from django.db.models import Sum
from django.utils import timezone

from .models import Order, Product


def get_owner_overview():
    """Calculate the store overview from current database records."""
    today = timezone.localdate()
    todays_orders = Order.objects.filter(created_at__date=today)
    sales = todays_orders.exclude(status=Order.Status.CANCELLED).aggregate(
        total=Sum("total_amount")
    )["total"] or Decimal("0.00")
    return {
        "date": today,
        "today_order_count": todays_orders.count(),
        "today_sales": sales,
        "product_count": Product.objects.count(),
        "low_stock_products": Product.objects.filter(is_active=True, stock__lte=5).order_by("stock", "name"),
        "recent_orders": Order.objects.prefetch_related("items__product").order_by("-created_at", "-pk")[:8],
    }
