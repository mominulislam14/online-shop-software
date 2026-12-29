from django.db import migrations, models


DEMO_PHONE = "01712-345678"
DEMO_ADDRESS = "Station Road, Rangpur"


def fill_empty_shop_contact(apps, schema_editor):
    ShopSettings = apps.get_model("shop", "ShopSettings")
    database = schema_editor.connection.alias
    settings = ShopSettings.objects.using(database).filter(pk=1).first()
    if settings is None:
        return

    fields_to_update = []
    if not (settings.phone or "").strip():
        settings.phone = DEMO_PHONE
        fields_to_update.append("phone")
    if not (settings.address or "").strip():
        settings.address = DEMO_ADDRESS
        fields_to_update.append("address")
    if fields_to_update:
        settings.save(using=database, update_fields=fields_to_update)


class Migration(migrations.Migration):
    dependencies = [("shop", "0006_shopsettings_widget_script_url")]

    operations = [
        migrations.AlterField(
            model_name="shopsettings",
            name="phone",
            field=models.CharField(default="01712-345678", blank=True, max_length=30),
        ),
        migrations.AlterField(
            model_name="shopsettings",
            name="address",
            field=models.TextField(default="Station Road, Rangpur", blank=True),
        ),
        migrations.RunPython(fill_empty_shop_contact, migrations.RunPython.noop),
    ]
