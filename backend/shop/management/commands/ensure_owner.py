import os

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand


class Command(BaseCommand):
    help = "Create or secure the configured owner account without printing its password."

    def handle(self, *args, **options):
        required_variables = ("OWNER_USERNAME", "OWNER_EMAIL", "OWNER_PASSWORD")
        values = {
            name: os.environ.get(name, "").strip()
            for name in required_variables
        }
        missing_variables = [name for name, value in values.items() if not value]

        if missing_variables:
            self.stdout.write(
                self.style.WARNING(
                    "Owner account was not changed. Missing environment variable(s): "
                    + ", ".join(missing_variables)
                )
            )
            return

        user_model = get_user_model()
        try:
            owner = user_model.objects.get(username=values["OWNER_USERNAME"])
        except user_model.DoesNotExist:
            owner = user_model.objects.create_superuser(
                username=values["OWNER_USERNAME"],
                email=values["OWNER_EMAIL"],
                password=values["OWNER_PASSWORD"],
            )
            self.stdout.write(
                self.style.SUCCESS(f"Created owner account: {owner.username}.")
            )
            return

        fields_to_update = []
        if not owner.is_staff:
            owner.is_staff = True
            fields_to_update.append("is_staff")
        if not owner.is_superuser:
            owner.is_superuser = True
            fields_to_update.append("is_superuser")

        if fields_to_update:
            owner.save(update_fields=fields_to_update)
            self.stdout.write(
                self.style.SUCCESS(
                    f"Updated owner permissions for existing account: {owner.username}."
                )
            )
        else:
            self.stdout.write(
                self.style.SUCCESS(
                    f"Owner account already exists with required permissions: {owner.username}."
                )
            )
