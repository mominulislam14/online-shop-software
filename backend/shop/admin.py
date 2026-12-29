from django.contrib import admin

from .models import Category, Order, OrderItem, Product, ShopSettings


@admin.register(ShopSettings)
class ShopSettingsAdmin(admin.ModelAdmin):
    fieldsets = [
        ("Store identity", {"fields": ["name", "tagline", "logo"]}),
        ("Storefront banner", {"fields": ["banner_headline", "banner_text", "announcement"]}),
        ("Contact and delivery", {"fields": ["phone", "address", "delivery_charge"]}),
        ("Brand colors", {"fields": ["primary_color", "accent_color"]}),
        ("External widget", {"fields": ["widget_script_url"]}),
    ]

    def has_add_permission(self, request):
        return super().has_add_permission(request) and not ShopSettings.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ["id", "name", "parent", "created_at"]
    list_filter = ["parent"]
    search_fields = ["name", "parent__name"]

    def get_queryset(self, request):
        return super().get_queryset(request).select_related("parent")


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ["id", "name", "category", "price", "stock", "is_active"]
    list_filter = ["category", "is_active"]
    search_fields = ["name", "description"]


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 1
    readonly_fields = ["subtotal"]


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ["id", "customer_name", "phone", "total_amount", "status", "created_at"]
    list_filter = ["status", "created_at"]
    search_fields = ["customer_name", "phone"]
    inlines = [OrderItemInline]
