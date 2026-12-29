from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [("shop", "0005_seed_shop_settings")]

    operations = [
        migrations.AddField(
            model_name="shopsettings",
            name="widget_script_url",
            field=models.URLField(blank=True, max_length=500, null=True),
        ),
    ]
