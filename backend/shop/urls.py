from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .api_views import CategoryViewSet, OrderViewSet, ProductViewSet, login, me, owner_overview, signup, shop_settings

router = DefaultRouter()
router.register("categories", CategoryViewSet)
router.register("products", ProductViewSet, basename="product")
router.register("orders", OrderViewSet, basename="order")

urlpatterns = [
    path("", include(router.urls)),
    path("shop-settings/", shop_settings),
    path("owner/overview/", owner_overview),
    path("auth/signup/", signup),
    path("auth/login/", login),
    path("auth/me/", me),
]
