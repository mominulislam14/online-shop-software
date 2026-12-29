from django.db import migrations
from django.db.models import Q


def seed_store_categories(apps, schema_editor):
    Category = apps.get_model("shop", "Category")
    Product = apps.get_model("shop", "Product")
    database = schema_editor.connection.alias

    clothing, _ = Category.objects.using(database).get_or_create(
        name="Clothing",
        parent=None,
    )
    electronics, _ = Category.objects.using(database).get_or_create(
        name="Electronics",
        parent=None,
    )

    shirt, _ = Category.objects.using(database).get_or_create(
        name="Shirt",
        parent=clothing,
    )
    pant, _ = Category.objects.using(database).get_or_create(
        name="Pant",
        parent=clothing,
    )
    mobile, _ = Category.objects.using(database).get_or_create(
        name="Mobile",
        parent=electronics,
    )
    television, _ = Category.objects.using(database).get_or_create(
        name="TV",
        parent=electronics,
    )

    clothing_products = Product.objects.using(database).filter(category=clothing)
    clothing_products.filter(
        Q(name__icontains="shirt")
        | Q(name__icontains="tee")
        | Q(name__icontains="polo")
    ).update(category=shirt)
    clothing_products.filter(
        Q(name__icontains="pant")
        | Q(name__icontains="trouser")
        | Q(name__icontains="jean")
    ).update(category=pant)
    clothing_products.exclude(category=shirt).exclude(category=pant).update(category=pant)

    electronics_products = Product.objects.using(database).filter(category=electronics)
    electronics_products.filter(
        Q(name__icontains="tv")
        | Q(name__icontains="television")
        | Q(name__icontains="monitor")
    ).update(category=television)
    electronics_products.exclude(category=television).update(category=mobile)


def restore_root_categories(apps, schema_editor):
    Category = apps.get_model("shop", "Category")
    Product = apps.get_model("shop", "Product")
    database = schema_editor.connection.alias

    for parent_name in ("Clothing", "Electronics"):
        parent = Category.objects.using(database).filter(
            name=parent_name,
            parent__isnull=True,
        ).first()
        if parent is None:
            continue
        children = Category.objects.using(database).filter(parent=parent)
        Product.objects.using(database).filter(category__in=children).update(category=parent)
        children.delete()


class Migration(migrations.Migration):
    dependencies = [
        ("shop", "0002_category_parent"),
    ]

    operations = [
        migrations.RunPython(seed_store_categories, restore_root_categories),
    ]
