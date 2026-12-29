from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand

from shop.models import Product


DEMO_IMAGE_MAP = {
    "Everyday Cargo Pant": "everyday-cargo-pant.jpg",
    "Slim Fit Chino Pant": "slim-fit-chino-pant.jpg",
    "Women's Linen Shirt": "womens-linen-shirt.jpg",
    "Men's Oxford Shirt": "mens-oxford-shirt.jpg",
    "StreamBox TV Soundbar": "tv-soundbar.jpg",
    "ClearCall Wireless Earbuds": "wireless-earbuds.jpg",
    "VisionPro 43-inch Smart TV": "smart-tv.jpg",
    "Nova X5 Smartphone": "smartphone.jpg",
    "Woven Storage Basket": "woven-storage-basket.jpg",
    "Non-stick Cookware Set": "non-stick-cookware-set.jpg",
    "Classic Leather Wallet": "classic-leather-wallet.jpg",
    "Daily Glow Face Wash": "daily-glow-face-wash.jpg",
}


class Command(BaseCommand):
    help = "Attach the matching local demo image to each demo product."

    def handle(self, *args, **options):
        products_dir = Path(settings.MEDIA_ROOT) / "products"
        attached_count = 0
        skipped_count = 0

        for product_name, filename in DEMO_IMAGE_MAP.items():
            image_path = products_dir / filename
            if not image_path.is_file():
                self.stdout.write(self.style.WARNING(f"Missing image file for {product_name}: {image_path}"))
                skipped_count += 1
                continue

            matches = Product.objects.filter(name=product_name)
            match_count = matches.count()
            if match_count == 0:
                self.stdout.write(self.style.WARNING(f"Product not found: {product_name}"))
                skipped_count += 1
                continue
            if match_count > 1:
                self.stdout.write(self.style.WARNING(f"Multiple products found; skipped to avoid guessing: {product_name}"))
                skipped_count += 1
                continue

            product = matches.first()
            image_name = f"products/{filename}"
            if product.image.name != image_name:
                product.image.name = image_name
                product.save(update_fields=["image", "updated_at"])
            attached_count += 1
            self.stdout.write(f"Attached {filename} to {product_name}.")

        summary = f"Attached images for {attached_count} product(s)."
        if skipped_count:
            summary += f" Skipped {skipped_count} item(s); review the warnings above."
            self.stdout.write(self.style.WARNING(summary))
        else:
            self.stdout.write(self.style.SUCCESS(summary))
