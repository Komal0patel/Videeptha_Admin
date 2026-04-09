from rest_framework import serializers
from .models import Page, Section, Block, Product, MainCategory, SubCategory, Coupon, Theme, Story, Hero, Order, OrderItem, Stock, StockMovement, Promotion, SupportTicket, BulkOrder
from bson import ObjectId
from decimal import Decimal
import datetime
from django.utils import timezone

from collections.abc import Mapping

class MongoSerializer(serializers.Serializer):
    def to_representation(self, instance):
        ret = {}
        fields = self._readable_fields
        is_mapping = isinstance(instance, Mapping)

        for field in fields:
            try:
                if is_mapping:
                    # Direct lookup to avoid DRF's exception-heavy get_attribute
                    val = instance.get(field.field_name, serializers.empty)
                    if val is serializers.empty and field.source and field.source != '*':
                        val = instance.get(field.source, serializers.empty)
                    
                    if val is serializers.empty:
                        # Fallback to DRF's logic 
                        attribute = field.get_attribute(instance)
                    else:
                        attribute = val
                else:
                    attribute = field.get_attribute(instance)
            except Exception:
                if field.default is not serializers.empty:
                    attribute = field.default
                elif field.allow_null:
                    attribute = None
                else:
                    continue
            
            if attribute is None:
                ret[field.field_name] = None
            else:
                ret[field.field_name] = field.to_representation(attribute)
        
        return self._convert_types(ret)

    def _convert_types(self, data, seen=None):
        if seen is None: seen = set()
        
        # Prevent infinite recursion for circular references
        if id(data) in seen: return "[Circular]"
        if isinstance(data, (list, dict)): seen.add(id(data))

        if isinstance(data, list):
            return [self._convert_types(item, seen) for item in data]
        elif isinstance(data, dict):
            return {str(k) if isinstance(k, ObjectId) else k: self._convert_types(v, seen) for k, v in data.items()}
        elif isinstance(data, ObjectId):
            return str(data)
        elif isinstance(data, Decimal):
            return float(data)
        return data

class BlockSerializer(MongoSerializer):
    id = serializers.CharField()
    type = serializers.CharField()
    content = serializers.DictField(required=False, default={})
    styles = serializers.DictField(required=False, default={})
    animations = serializers.DictField(required=False, default={})
    visibility = serializers.DictField(required=False, default={"mobile": True, "tablet": True, "desktop": True})

class SectionSerializer(MongoSerializer):
    id = serializers.CharField()
    layout = serializers.CharField(required=False, default='default')
    styles = serializers.DictField(required=False, default={})
    blocks = BlockSerializer(many=True, required=False, default=[])
    order = serializers.IntegerField(required=False, default=0)

class PageSerializer(MongoSerializer):
    id = serializers.CharField(read_only=True)
    _id = serializers.CharField(source='id', read_only=True)
    name = serializers.CharField()
    slug = serializers.CharField()
    meta_title = serializers.CharField(required=False, allow_blank=True)
    meta_description = serializers.CharField(required=False, allow_blank=True)
    layout = serializers.CharField(default="default")
    is_active = serializers.BooleanField(default=True)
    status = serializers.CharField(default="draft")
    sections = SectionSerializer(many=True, required=False, default=[])
    version = serializers.IntegerField(default=1)
    
    def create(self, validated_data):
        print(f"--> [DEBUG] Creating Page: {validated_data.get('name')} (Slug: {validated_data.get('slug')})")
        sections_data = validated_data.pop('sections', [])
        page = Page(**validated_data)
        
        sections = []
        for section_data in sections_data:
            blocks_data = section_data.pop('blocks', [])
            section = Section(**section_data)
            section.blocks = [Block(**b) for b in blocks_data]
            sections.append(section)
        
        page.sections = sections
        try:
            page.save()
            print(f"--> [DEBUG] Page saved successfully with ID: {page.id}")
        except Exception as e:
            print(f"--> [ERROR] Failed to save page: {str(e)}")
            raise e
        return page

    def update(self, instance, validated_data):
        print(f"--> [DEBUG] Updating Page ID {instance.id}: {validated_data.get('name')} (Slug: {validated_data.get('slug')})")
        sections_data = validated_data.pop('sections', [])
        
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
            
        sections = []
        for section_data in sections_data:
            blocks_data = section_data.pop('blocks', [])
            section = Section(**section_data)
            section.blocks = [Block(**b) for b in blocks_data]
            sections.append(section)
            
        instance.sections = sections
        try:
            instance.save()
            print(f"--> [DEBUG] Page updated successfully")
        except Exception as e:
            print(f"--> [ERROR] Failed to update page: {str(e)}")
            raise e
        return instance

class PageListSerializer(MongoSerializer):
    id = serializers.CharField(read_only=True)
    _id = serializers.CharField(source='id', read_only=True)
    name = serializers.CharField()
    slug = serializers.CharField()
    meta_title = serializers.CharField(required=False, allow_blank=True)
    layout = serializers.CharField(default="default")
    is_active = serializers.BooleanField(default=True)
    status = serializers.CharField(default="draft")
    version = serializers.IntegerField(default=1)

class MainCategorySerializer(MongoSerializer):
    id = serializers.CharField(read_only=True)
    _id = serializers.CharField(source='id', read_only=True)
    name = serializers.CharField()
    slug = serializers.CharField()
    description = serializers.CharField(required=False, allow_blank=True)
    media_url = serializers.CharField(required=False, allow_blank=True)
    media_type = serializers.CharField(default="image")
    is_active = serializers.BooleanField(default=True)
    order = serializers.IntegerField(default=0)

    def create(self, validated_data):
        return MainCategory.objects.create(**validated_data)

    def update(self, instance, validated_data):
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        return instance

class SubCategorySerializer(MongoSerializer):
    id = serializers.CharField(read_only=True)
    _id = serializers.CharField(source='id', read_only=True)
    main_category_id = serializers.CharField()
    name = serializers.CharField()
    slug = serializers.CharField()
    description = serializers.CharField(required=False, allow_blank=True)
    media_url = serializers.CharField(required=False, allow_blank=True)
    media_type = serializers.CharField(default="image")
    is_active = serializers.BooleanField(default=True)
    order = serializers.IntegerField(default=0)

    def create(self, validated_data):
        return SubCategory.objects.create(**validated_data)

    def update(self, instance, validated_data):
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        return instance

class ProductSerializer(MongoSerializer):
    id = serializers.CharField(read_only=True)
    _id = serializers.CharField(source='id', read_only=True)
    name = serializers.CharField()
    description = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    price = serializers.DecimalField(max_digits=10, decimal_places=2)
    discount_price = serializers.DecimalField(max_digits=10, decimal_places=2, required=False, allow_null=True)
    stock = serializers.DecimalField(max_digits=12, decimal_places=3) # Support decimal stock
    unit = serializers.CharField(required=False, default='pcs')
    images = serializers.ListField(child=serializers.CharField())
    main_category_id = serializers.CharField(required=False, allow_null=True, allow_blank=True)
    subcategory_id = serializers.CharField(required=False, allow_null=True, allow_blank=True)
    category_ids = serializers.ListField(child=serializers.CharField())
    attributes = serializers.DictField()
    videos = serializers.ListField(child=serializers.CharField(), required=False, default=[])
    is_active = serializers.BooleanField(default=True)
    is_media_hidden = serializers.BooleanField(default=False)

    def to_representation(self, instance):
        representation = super().to_representation(instance)
        # Ensure stock is converted to float for JSON
        representation['stock'] = float(instance.stock) if hasattr(instance, 'stock') else 0
        
        currency = self.context.get('currency', 'USD')
        rate = float(self.context.get('exchange_rate', 80.0))
        
        # Base price is USD. 
        if currency == 'INR':
            representation['price'] = float(instance.price) * rate
            if instance.discount_price:
                # Use discount if exists
                representation['price'] = float(instance.discount_price) * rate
        else:
            representation['price'] = float(instance.discount_price) if instance.discount_price else float(instance.price)
            
        return representation

    def create(self, validated_data):
        return Product.objects.create(**validated_data)

    def update(self, instance, validated_data):
        print(f"--> [DEBUG] Updating product: {instance.name}")
        for attr, value in validated_data.items():
            if attr not in ['id', '_id']:
                setattr(instance, attr, value)
        instance.save()
        return instance

class CouponSerializer(MongoSerializer):
    id = serializers.CharField(read_only=True)
    _id = serializers.CharField(source='id', read_only=True)
    code = serializers.CharField()
    discount_type = serializers.CharField()
    discount_value = serializers.DecimalField(max_digits=10, decimal_places=2)
    min_cart_value = serializers.DecimalField(max_digits=10, decimal_places=2)
    expiry_date = serializers.DateTimeField(required=False, allow_null=True)
    usage_limit = serializers.IntegerField(required=False, allow_null=True)
    usage_count = serializers.IntegerField(default=0)
    is_active = serializers.BooleanField(default=True)
    applied_to = serializers.DictField()

    def create(self, validated_data):
        return Coupon.objects.create(**validated_data)

    def update(self, instance, validated_data):
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        return instance

class ThemeSerializer(MongoSerializer):
    id = serializers.CharField(read_only=True)
    _id = serializers.CharField(source='id', read_only=True)
    name = serializers.CharField()
    colors = serializers.DictField()
    dark_mode_colors = serializers.DictField(required=False)
    light_mode_colors = serializers.DictField(required=False)
    button_styles = serializers.DictField(required=False)
    typography = serializers.DictField()
    animation_defaults = serializers.DictField(required=False)
    global_background = serializers.DictField(required=False)
    bg_blur = serializers.IntegerField(required=False, default=0)
    bg_brightness = serializers.IntegerField(required=False, default=100)
    is_active = serializers.BooleanField(default=True)

    def create(self, validated_data):
        return Theme.objects.create(**validated_data)

    def update(self, instance, validated_data):
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        return instance

class StoryListSerializer(MongoSerializer):
    id = serializers.CharField(read_only=True)
    _id = serializers.CharField(source='id', read_only=True)
    title = serializers.CharField()
    subtitle = serializers.CharField(required=False, allow_blank=True)
    thumbnailImage = serializers.CharField(required=False, allow_blank=True)
    heroImage = serializers.CharField(required=False, allow_blank=True)
    shortExcerpt = serializers.CharField(required=False, allow_blank=True)
    is_active = serializers.BooleanField(default=True)

    def to_representation(self, instance):
        ret = super().to_representation(instance)
        # Prevent 6MB base64 thumbnails from killing performance
        for field in ['thumbnailImage', 'heroImage']:
            if ret.get(field) and len(str(ret[field])) > 1000:
                ret[field] = "[Large Base64 String Truncated for Speed]"
        return ret

class StorySerializer(MongoSerializer):
    id = serializers.CharField(read_only=True)
    _id = serializers.CharField(source='id', read_only=True)
    title = serializers.CharField()
    subtitle = serializers.CharField(required=False, allow_blank=True)
    thumbnailImage = serializers.CharField(required=False, allow_blank=True)
    heroImage = serializers.CharField(required=False, allow_blank=True)
    shortExcerpt = serializers.CharField(required=False, allow_blank=True)
    fullStoryContent = serializers.ListField(child=serializers.DictField())
    is_active = serializers.BooleanField(default=True)

    def create(self, validated_data):
        return Story.objects.create(**validated_data)

    def update(self, instance, validated_data):
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        return instance

class HeroLiteSerializer(MongoSerializer):
    id = serializers.CharField(read_only=True)
    title = serializers.CharField()
    subtitle = serializers.CharField(required=False, allow_blank=True)
    description = serializers.CharField(required=False, allow_blank=True)
    backgroundImage = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    videoUrl = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    bg_type = serializers.CharField(default='image')
    bg_gradient = serializers.JSONField(required=False, allow_null=True, default=dict)
    alignment = serializers.CharField(required=False, allow_blank=True, allow_null=True, default='center')
    content_x = serializers.IntegerField(required=False, allow_null=True, default=50)
    content_y = serializers.IntegerField(required=False, allow_null=True, default=50)
    bg_blur = serializers.IntegerField(required=False, allow_null=True, default=0)
    bg_brightness = serializers.IntegerField(required=False, allow_null=True, default=100)
    title_font = serializers.CharField(required=False, allow_blank=True, allow_null=True, default='Outfit')
    title_color = serializers.CharField(required=False, allow_blank=True, allow_null=True, default='#ffffff')
    title_size = serializers.CharField(required=False, allow_blank=True, allow_null=True, default='text-5xl')
    subtitle_font = serializers.CharField(required=False, allow_blank=True, allow_null=True, default='Outfit')
    subtitle_size = serializers.CharField(required=False, allow_blank=True, allow_null=True, default='text-xl')
    subtitle_color = serializers.CharField(required=False, allow_blank=True, allow_null=True, default='#ffffff')
    description_color = serializers.CharField(required=False, allow_blank=True, allow_null=True, default='#ffffff')
    ctaText = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    ctaLink = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    secondaryCtaText = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    secondaryCtaLink = serializers.CharField(required=False, allow_blank=True, allow_null=True)

class HeroSerializer(MongoSerializer):
    id = serializers.CharField(read_only=True)
    _id = serializers.CharField(source='id', read_only=True)
    title = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    subtitle = serializers.CharField(required=False, allow_blank=True)
    description = serializers.CharField(required=False, allow_blank=True)
    backgroundImage = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    videoUrl = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    bg_type = serializers.CharField(required=False, allow_blank=True, allow_null=True, default='image')
    bg_gradient = serializers.JSONField(required=False, allow_null=True, default=dict)
    alignment = serializers.CharField(required=False, allow_blank=True, allow_null=True, default='center')
    content_x = serializers.IntegerField(required=False, allow_null=True, default=50)
    content_y = serializers.IntegerField(required=False, allow_null=True, default=50)
    bg_blur = serializers.IntegerField(required=False, allow_null=True, default=0)
    bg_brightness = serializers.IntegerField(required=False, allow_null=True, default=100)
    title_font = serializers.CharField(required=False, allow_blank=True, allow_null=True, default='Outfit')
    title_color = serializers.CharField(required=False, allow_blank=True, allow_null=True, default='#ffffff')
    title_size = serializers.CharField(required=False, allow_blank=True, allow_null=True, default='text-5xl')
    subtitle_font = serializers.CharField(required=False, allow_blank=True, allow_null=True, default='Outfit')
    subtitle_size = serializers.CharField(required=False, allow_blank=True, allow_null=True, default='text-xl')
    subtitle_color = serializers.CharField(required=False, allow_blank=True, allow_null=True, default='#ffffff')
    description_color = serializers.CharField(required=False, allow_blank=True, allow_null=True, default='#ffffff')
    ctaText = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    ctaLink = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    secondaryCtaText = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    secondaryCtaLink = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    is_active = serializers.BooleanField(default=True)

    def create(self, validated_data):
        return Hero.objects.create(**validated_data)

    def update(self, instance, validated_data):
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        return instance

class NavigationItemSerializer(MongoSerializer):
    label = serializers.CharField()
    link = serializers.CharField()
    order = serializers.IntegerField(default=0)
    is_active = serializers.BooleanField(default=True)

class NavigationSerializer(MongoSerializer):
    id = serializers.CharField(read_only=True)
    _id = serializers.CharField(source='id', read_only=True)
    name = serializers.CharField()
    items = NavigationItemSerializer(many=True)

    def create(self, validated_data):
        items_data = validated_data.pop('items', [])
        nav = Navigation(**validated_data)
        nav.items = [NavigationItem(**item) for item in items_data]
        nav.save()
        return nav

    def update(self, instance, validated_data):
        items_data = validated_data.pop('items', [])
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.items = [NavigationItem(**item) for item in items_data]
        instance.save()
        return instance

class PolicySerializer(MongoSerializer):
    id = serializers.CharField(read_only=True)
    _id = serializers.CharField(source='id', read_only=True)
    title = serializers.CharField()
    slug = serializers.CharField()
    content = serializers.CharField(required=False, allow_blank=True, default='')
    order = serializers.IntegerField(default=0)
    is_active = serializers.BooleanField(default=True)
    updated_at = serializers.DateTimeField(read_only=True)

    def create(self, validated_data):
        from .models import Policy
        return Policy.objects.create(**validated_data)

    def update(self, instance, validated_data):
        import datetime
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.updated_at = datetime.datetime.utcnow()
        instance.save()
        return instance

class OrderItemSerializer(MongoSerializer):
    product_id = serializers.CharField()
    product_name = serializers.CharField()
    quantity = serializers.IntegerField()
    price_at_purchase = serializers.DecimalField(max_digits=10, decimal_places=2)
    subtotal = serializers.DecimalField(max_digits=10, decimal_places=2)

class OrderSerializer(MongoSerializer):
    id = serializers.CharField(read_only=True)
    _id = serializers.CharField(source='id', read_only=True)
    user_id = serializers.CharField()
    order_number = serializers.CharField()
    items = OrderItemSerializer(many=True)
    total_amount = serializers.DecimalField(max_digits=10, decimal_places=2)
    currency = serializers.CharField()
    status = serializers.CharField()
    shipping_address = serializers.DictField()
    payment_details = serializers.DictField(required=False, allow_null=True)
    admin_notes = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    transportation_info = serializers.DictField(required=False, allow_null=True)
    delivery_time_estimate = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    tracking_link = serializers.URLField(required=False, allow_blank=True, allow_null=True)
    customer_phone = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    created_at = serializers.DateTimeField(read_only=True)
    updated_at = serializers.DateTimeField(read_only=True)

    # Virtual fields
    customer_name = serializers.SerializerMethodField()

    def get_customer_name(self, obj):
        return obj.shipping_address.get('full_name', 'Unnamed Customer')

    def update(self, instance, validated_data):
        # Handle simple fields
        for attr, value in validated_data.items():
            if attr not in ['items', 'id', '_id', 'user_id', 'order_number']:
                setattr(instance, attr, value)
        
        # Handle Nested Items if provided (though usually not changed in admin)
        items_data = validated_data.get('items')
        if items_data is not None:
            instance.items = items_data # MongoDB can take the list directly
        
        instance.updated_at = datetime.datetime.utcnow()
        instance.save()
        return instance

class StockMovementSerializer(MongoSerializer):
    quantity = serializers.IntegerField()
    reason = serializers.CharField()
    created_at = serializers.DateTimeField(read_only=True)

class StockSerializer(MongoSerializer):
    id = serializers.CharField(read_only=True)
    _id = serializers.CharField(source='id', read_only=True)
    product_id = serializers.CharField()
    current_quantity = serializers.DecimalField(max_digits=12, decimal_places=3)
    low_stock_threshold = serializers.DecimalField(max_digits=12, decimal_places=3)
    unit = serializers.CharField()
    movements = StockMovementSerializer(many=True, required=False)
    updated_at = serializers.DateTimeField(read_only=True)

class PromotionSerializer(MongoSerializer):
    id = serializers.CharField(read_only=True)
    _id = serializers.CharField(source='id', read_only=True)
    title = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    subtitle = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    description = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    ctaText = serializers.CharField(default="Learn More")
    ctaLink = serializers.CharField(default="/products")
    
    title_font = serializers.CharField(default="Outfit")
    title_size = serializers.CharField(default="text-6xl")
    title_color = serializers.CharField(default="#ffffff")
    subtitle_font = serializers.CharField(default="Outfit")
    subtitle_size = serializers.CharField(default="text-xs")
    subtitle_color = serializers.CharField(default="#4ade80")
    
    target_type = serializers.CharField(default="all")
    target_ids = serializers.ListField(child=serializers.CharField(), required=False)
    coupon_code = serializers.CharField(required=False, allow_blank=True)
    
    background_type = serializers.CharField(default="color")
    background_image = serializers.CharField(required=False, allow_blank=True)
    background_video = serializers.CharField(required=False, allow_blank=True)
    background_color = serializers.CharField(default="#ffffff")
    background_gradient = serializers.JSONField(required=False, allow_null=True, default=dict)
    is_active = serializers.BooleanField(default=True)
    order = serializers.IntegerField(default=0)
    created_at = serializers.DateTimeField(read_only=True)
    updated_at = serializers.DateTimeField(read_only=True)

    def create(self, validated_data):
        return Promotion.objects.create(**validated_data)

    def update(self, instance, validated_data):
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        return instance

class SupportTicketSerializer(MongoSerializer):
    id = serializers.CharField(read_only=True)
    _id = serializers.CharField(source='id', read_only=True)
    user_id = serializers.CharField()
    issue_type = serializers.CharField()
    description = serializers.CharField()
    other_description = serializers.CharField(required=False, allow_blank=True)
    media_urls = serializers.ListField(child=serializers.CharField(), required=False)
    status = serializers.CharField(default="open")
    conversations = serializers.ListField(child=serializers.DictField(), required=False)
    created_at = serializers.DateTimeField(read_only=True)
    updated_at = serializers.DateTimeField(read_only=True)

    def create(self, validated_data):
        return SupportTicket.objects.create(**validated_data)

class BulkOrderSerializer(MongoSerializer):
    id = serializers.CharField(read_only=True)
    _id = serializers.CharField(source='id', read_only=True)
    user_id = serializers.CharField()
    order_number = serializers.CharField()
    items = serializers.JSONField()
    total_amount = serializers.DecimalField(max_digits=12, decimal_places=2)
    negotiated_price = serializers.DecimalField(max_digits=12, decimal_places=2, required=False, allow_null=True)
    currency = serializers.CharField(default="INR")
    status = serializers.CharField()
    bulk_status = serializers.CharField()
    shipping_address = serializers.DictField()
    manager_instructions = serializers.CharField(required=False, allow_blank=True, default="")
    confirmed_delivery_date = serializers.DateField(required=False, allow_null=True)
    confirmed_delivery_time = serializers.CharField(required=False, allow_blank=True, default="")
    transportation_info = serializers.JSONField(required=False, default=dict)
    tracking_link = serializers.URLField(required=False, allow_blank=True, allow_null=True)
    is_completed = serializers.BooleanField(default=False)
    created_at = serializers.DateTimeField(read_only=True)
    updated_at = serializers.DateTimeField(read_only=True)

    # Virtual fields
    customer_name = serializers.SerializerMethodField()
    customer_phone = serializers.SerializerMethodField()

    def get_customer_name(self, obj):
        return obj.shipping_address.get('full_name', 'Unnamed Customer')

    def get_customer_phone(self, obj):
        return obj.shipping_address.get('phone', 'N/A')

    def update(self, instance, validated_data):
        # Handle simple fields
        for attr, value in validated_data.items():
            if attr not in ['items', 'id', '_id', 'user_id', 'order_number']:
                setattr(instance, attr, value)
        
        # Handle Nested Items
        items_data = validated_data.get('items')
        if items_data is not None:
            instance.items = items_data

        instance.updated_at = datetime.datetime.utcnow()
        instance.save()
        return instance
