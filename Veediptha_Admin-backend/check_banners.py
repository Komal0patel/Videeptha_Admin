import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from api.models import Banner
count = Banner.objects.count()
banners = Banner.objects.all()

print(f"BANNER_COUNT: {count}")
for b in banners:
    print(f"ID: {b.id}, Title: {b.title}, Active: {b.is_active}")
