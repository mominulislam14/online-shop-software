from django.db.models import Q
from rest_framework import filters, permissions, viewsets

from decimal import Decimal

from django.db import transaction
from django.db.models.deletion import ProtectedError
from rest_framework import filters, permissions, status, viewsets
from rest_framework.response import Response

from .models import Category, Order, OrderItem, Product, ShopSettings
from .serializers import (
    CategorySerializer,
    OrderCreateSerializer,
    OrderSerializer,
    ProductSerializer,
    LoginSerializer,
    SignupSerializer,
    UserSerializer,
    ShopSettingsSerializer,
)

from django.contrib.auth import authenticate
from rest_framework.authtoken.models import Token
from rest_framework.decorators import action, api_view, permission_classes
from .owner_overview import get_owner_overview
from .serializers import OrderStatusSerializer



class IsAdminOrReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return bool(request.user and request.user.is_staff)


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.select_related("parent").all()
    serializer_class = CategorySerializer
    permission_classes = [IsAdminOrReadOnly]
    http_method_names = ["get", "post", "patch", "put", "head", "options"]


@api_view(["GET", "PATCH"])
@permission_classes([IsAdminOrReadOnly])
def shop_settings(request):
    settings = ShopSettings.objects.filter(pk=1).first()
    if settings is None:
        return Response({"detail": "Shop settings are not configured."}, status=status.HTTP_404_NOT_FOUND)
    if request.method == "PATCH":
        serializer = ShopSettingsSerializer(
            settings, data=request.data, partial=True, context={"request": request}
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)
    return Response(ShopSettingsSerializer(settings, context={"request": request}).data)


class ProductViewSet(viewsets.ModelViewSet):
    serializer_class = ProductSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ["name", "description"]
    ordering_fields = ["price", "created_at"]
    permission_classes = [IsAdminOrReadOnly]

    def get_queryset(self):
        queryset = Product.objects.select_related("category")
        if not (self.request.user and self.request.user.is_staff):
            queryset = queryset.filter(is_active=True)
        category_id = self.request.query_params.get("category")
        if category_id:
            category = Category.objects.filter(pk=category_id).only("id", "parent_id").first()
            if category is None:
                return queryset.none()
            if category.parent_id is None:
                queryset = queryset.filter(
                    Q(category_id=category.pk) | Q(category__parent_id=category.pk)
                )
            else:
                queryset = queryset.filter(category_id=category.pk)
        in_stock = self.request.query_params.get("in_stock", "").lower()
        if in_stock in {"1", "true", "yes"}:
            queryset = queryset.filter(stock__gt=0)
        return queryset

    def destroy(self, request, *args, **kwargs):
        try:
            return super().destroy(request, *args, **kwargs)
        except ProtectedError:
            return Response(
                {"detail": "This product has order history and cannot be deleted. Disable it instead."},
                status=status.HTTP_409_CONFLICT,
            )


class OrderViewSet(viewsets.ModelViewSet):
    serializer_class = OrderSerializer
    http_method_names = ["get", "post", "patch", "head", "options"]

    def get_permissions(self):
        if self.action == "create":
            return [permissions.AllowAny()]
        if self.action == "update_status":
            return [IsAdminOrReadOnly()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        user = self.request.user
        queryset = Order.objects.prefetch_related("items__product")
        if user.is_staff:
            return queryset
        return queryset.filter(user=user)

    @action(detail=True, methods=["patch"], url_path="status")
    def update_status(self, request, pk=None):
        order = self.get_object()
        serializer = OrderStatusSerializer(order, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(OrderSerializer(order, context={"request": request}).data)

    def create(self, request, *args, **kwargs):
        serializer = OrderCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        with transaction.atomic():
            shop = ShopSettings.objects.filter(pk=1).first()
            delivery_charge = shop.delivery_charge if shop else Decimal("0")
            total = delivery_charge
            order_items = []

            for item in data["items"]:
                product = (
                    Product.objects.select_for_update()
                    .filter(id=item["product"], is_active=True)
                    .first()
                )
                if product is None:
                    return Response(
                        {"detail": "Product not found."},
                        status=status.HTTP_400_BAD_REQUEST,
                    )
                if product.stock < item["quantity"]:
                    return Response(
                        {"detail": f"Not enough stock for {product.name}."},
                        status=status.HTTP_400_BAD_REQUEST,
                    )

                product.stock -= item["quantity"]
                product.save(update_fields=["stock"])
                total += product.price * item["quantity"]
                order_items.append(
                    OrderItem(
                        product=product,
                        quantity=item["quantity"],
                        price=product.price,
                    )
                )

            order = Order.objects.create(
                user=request.user if request.user.is_authenticated else None,
                customer_name=data["customer_name"],
                phone=data["phone"],
                address=data["address"],
                total_amount=total,
                delivery_charge=delivery_charge,
            )
            for order_item in order_items:
                order_item.order = order
            OrderItem.objects.bulk_create(order_items)

        return Response(
            OrderSerializer(order).data,
            status=status.HTTP_201_CREATED,
        )


@api_view(["POST"])
@permission_classes([permissions.AllowAny])
def signup(request):
    serializer = SignupSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = serializer.save()
    token, _ = Token.objects.get_or_create(user=user)
    return Response(
        {"token": token.key, "user": UserSerializer(user).data},
        status=status.HTTP_201_CREATED,
    )


@api_view(["POST"])
@permission_classes([permissions.AllowAny])
def login(request):
    serializer = LoginSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = authenticate(
        username=serializer.validated_data["username"],
        password=serializer.validated_data["password"],
    )
    if user is None:
        return Response(
            {"detail": "Invalid username or password."},
            status=status.HTTP_400_BAD_REQUEST,
        )
    token, _ = Token.objects.get_or_create(user=user)
    return Response({"token": token.key, "user": UserSerializer(user).data})


@api_view(["GET"])
@permission_classes([permissions.IsAuthenticated])
def me(request):
    return Response(UserSerializer(request.user).data)


@api_view(["GET"])
@permission_classes([IsAdminOrReadOnly])
def owner_overview(request):
    overview = get_owner_overview()
    return Response({
        "date": overview["date"],
        "today_order_count": overview["today_order_count"],
        "today_sales": overview["today_sales"],
        "product_count": overview["product_count"],
        "low_stock_products": ProductSerializer(
            overview["low_stock_products"], many=True, context={"request": request}
        ).data,
        "recent_orders": OrderSerializer(
            overview["recent_orders"], many=True, context={"request": request}
        ).data,
    })
