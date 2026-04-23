import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'vid_admin.settings')
django.setup()

from api.models import Banner
from api.serializers import BannerSerializer

def test_update():
    banner = Banner.objects.first()
    if not banner:
        print("No banners found")
        return
    
    print(f"Testing with Banner ID: {banner.pk}, Title: {banner.title}")
    
    data = {
        'title': banner.title + ' (Updated)',
        'show_leaf': not banner.show_leaf
    }
    
    serializer = BannerSerializer(banner, data=data, partial=True)
    if serializer.is_valid():
        print("Serializer is valid")
        updated_instance = serializer.save()
        print(f"Updated Title: {updated_instance.title}")
        print(f"Updated show_leaf: {updated_instance.show_leaf}")
        
        # Verify in DB
        db_instance = Banner.objects.get(pk=banner.pk)
        print(f"DB Title: {db_instance.title}")
        print(f"DB show_leaf: {db_instance.show_leaf}")
        
        if db_instance.title == data['title']:
            print("SUCCESS: DB reflects changes")
        else:
            print("FAILURE: DB does NOT reflect changes")
    else:
        print(f"Serializer ERRORS: {serializer.errors}")

if __name__ == "__main__":
    test_update()
