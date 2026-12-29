from django.db import migrations


def seed_shop_settings(apps, schema_editor):
    ShopSettings = apps.get_model("shop", "ShopSettings")
    ShopSettings.objects.using(schema_editor.connection.alias).get_or_create(
        pk=1,
        defaults={
            "name": "Rangpur Fashion",
            "tagline": "Quality products with cash on delivery.",
            "banner_headline": "Good finds, right to your door.",
            "banner_text": "Discover everyday favorites from Rangpur Fashion.",
            "announcement": "Cash on delivery all over Bangladesh",
            "delivery_charge": 60,
        },
    )


class Migration(migrations.Migration):
    dependencies = [("shop", "0004_shopsettings_order_delivery_charge")]
    operations = [migrations.RunPython(seed_shop_settings, migrations.RunPython.noop)]
