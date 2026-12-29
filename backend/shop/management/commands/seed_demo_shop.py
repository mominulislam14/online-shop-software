from django.core.management.base import BaseCommand

from shop.models import Category, Product


DEMO_CATEGORIES = {
    "Clothing": ["Shirt", "Pant"],
    "Electronics": ["Mobile", "TV"],
    "Home & Living": ["Kitchen", "Decor"],
    "Beauty & Care": ["Skincare", "Accessories"],
}

DEMO_PRODUCTS = [
    ("Men's Oxford Shirt", "Shirt", "1250.00", "1500.00", 24, "A breathable cotton shirt with a clean everyday fit."),
    ("Women's Linen Shirt", "Shirt", "1450.00", "1750.00", 18, "Lightweight linen blend shirt for warm days."),
    ("Slim Fit Chino Pant", "Pant", "1650.00", "2000.00", 16, "Comfortable stretch chinos with a neat tapered cut."),
    ("Everyday Cargo Pant", "Pant", "1350.00", "1600.00", 11, "Durable casual trousers with practical storage pockets."),
    ("Nova X5 Smartphone", "Mobile", "32990.00", "36990.00", 8, "A fast everyday smartphone with a bright display and long battery life."),
    ("ClearCall Wireless Earbuds", "Mobile", "1499.00", "1999.00", 32, "Compact wireless earbuds with a clear microphone."),
    ("VisionPro 43-inch Smart TV", "TV", "32990.00", "38990.00", 6, "A vivid 4K smart television for movies, sports, and streaming."),
    ("StreamBox TV Soundbar", "TV", "6990.00", "8490.00", 9, "A slim soundbar that brings fuller sound to your living room."),
    ("Non-stick Cookware Set", "Kitchen", "2890.00", "3490.00", 14, "A practical cookware set for quick family meals."),
    ("Woven Storage Basket", "Decor", "850.00", "1100.00", 20, "Hand-finished storage basket for an organised home."),
    ("Daily Glow Face Wash", "Skincare", "620.00", "750.00", 28, "A gentle daily cleanser for a fresh, comfortable feel."),
    ("Classic Leather Wallet", "Accessories", "990.00", "1250.00", 17, "A compact wallet with room for cards and everyday essentials."),
]


class Command(BaseCommand):
    help = "Create or refresh safe, repeatable demo categories and products."

    def handle(self, *args, **options):
        child_map = {}
        for parent_name, child_names in DEMO_CATEGORIES.items():
            parent, _ = Category.objects.get_or_create(name=parent_name, parent=None)
            for child_name in child_names:
                child, _ = Category.objects.get_or_create(name=child_name, parent=parent)
                child_map[child_name] = child

        for name, category_name, price, old_price, stock, description in DEMO_PRODUCTS:
            Product.objects.update_or_create(
                name=name,
                category=child_map[category_name],
                defaults={
                    "price": price,
                    "old_price": old_price,
                    "stock": stock,
                    "description": description,
                    "is_active": True,
                },
            )

        self.stdout.write(self.style.SUCCESS("Demo categories and products are ready."))
