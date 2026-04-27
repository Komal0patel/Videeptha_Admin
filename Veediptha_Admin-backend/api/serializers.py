from rest_framework import serializers
from .models import Page, Section, Block, Product, MainCategory, SubCategory, Coupon, Theme, Story, Hero, Order, Stock, Promotion, SupportTicket, BulkOrder, Banner, Policy, Navigation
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
                    val = instance.get(field.field_name, serializers.empty)
                    if val is serializers.empty and field.source and field.source != '*':
                        val = instance.get(field.source, serializers.empty)
                    attribute = val if val is not serializers.empty else field.get_attribute(instance)
                else:
                    attribute = field.get_attribute(instance)
            except Exception:
                if field.default is not serializers.empty: attribute = field.default
                elif field.allow_null: attribute = None
                else: continue
            if attribute is None: ret[field.field_name] = None
            else: ret[field.field_name] = field.to_representation(attribute)
        return self._convert_types(ret)

    def _convert_types(self, data, seen=None):
        if seen is None: seen = set()
        if id(data) in seen: return "[Circular]"
        if isinstance(data, (list, dict)): seen.add(id(data))
        if isinstance(data, list): return [self._convert_types(item, seen) for item in data]
        elif isinstance(data, dict): return {str(k) if isinstance(k, ObjectId) else k: self._convert_types(v, seen) for k, v in data.items()}
        elif isinstance(data, ObjectId): return str(data)
        elif isinstance(data, Decimal): return float(data)
        return data

class OrderSerializer(MongoSerializer):
    id = serializers.CharField(read_only=True)
    _id = serializers.CharField(source='id', read_only=True)
    order_number = serializers.CharField()
    total_amount = serializers.DecimalField(max_digits=10, decimal_places=2)
    status = serializers.CharField()
    created_at = serializers.DateTimeField(read_only=True)
    items = serializers.ListField(child=serializers.DictField(), required=False, default=[])
    customer_name = serializers.SerializerMethodField()
    def get_customer_name(self, obj):
        addr = getattr(obj, 'shipping_address', {})
        if isinstance(addr, dict): return addr.get('full_name', 'Unnamed Customer')
        return 'Unnamed Customer'
    def update(self, instance, validated_data):
        for attr, value in validated_data.items(): setattr(instance, attr, value)
        instance.save()
        return instance

class ProductSerializer(MongoSerializer):
    id = serializers.CharField(read_only=True)
    _id = serializers.CharField(source='id', read_only=True)
    name = serializers.CharField()
    price = serializers.DecimalField(max_digits=10, decimal_places=2)
    stock = serializers.DecimalField(max_digits=12, decimal_places=3)
    images = serializers.ListField(child=serializers.CharField(), required=False, default=[])
    category_ids = serializers.ListField(child=serializers.CharField(), required=False, default=[])
    is_active = serializers.BooleanField(default=True)
    def update(self, instance, validated_data):
        for attr, value in validated_data.items():
            if attr not in ['id', '_id']: setattr(instance, attr, value)
        instance.save()
        return instance

class BannerSerializer(serializers.ModelSerializer):
    id = serializers.CharField(read_only=True)
    _id = serializers.CharField(source='id', read_only=True)
    title = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    subtitle = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    description = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    titleColor = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    subtitleColor = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    descriptionColor = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    ctaTextColor = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    ctaBgColor = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    show_leaf = serializers.BooleanField(required=False, allow_null=True)
    class Meta:
        model = Banner
        fields = '__all__'
    def to_representation(self, instance):
        ret = super().to_representation(instance)
        if 'id' in ret: ret['_id'] = ret['id']
        ret['show_leaf'] = bool(getattr(instance, 'show_leaf', False))
        return ret
    def update(self, instance, validated_data):
        # Force the boolean state correctly
        if 'show_leaf' in validated_data:
            val = validated_data.get('show_leaf')
            validated_data['show_leaf'] = bool(val) if val is not None else False
            
        # Clean up ID fields to avoid immutable field errors in MongoDB
        validated_data.pop('id', None)
        validated_data.pop('_id', None)
        
        # Consistent application of updates
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        
        instance.save()
        
        # Refresh the instance from DB for the response
        instance.refresh_from_db()
        return instance

# -- Minimal stubs for other serializers --
class PageSerializer(MongoSerializer): 
    id = serializers.CharField(read_only=True)
    def update(self, instance, validated_data):
        for attr, value in validated_data.items(): setattr(instance, attr, value)
        instance.save()
        return instance
class PageListSerializer(MongoSerializer): id = serializers.CharField(read_only=True)
class MainCategorySerializer(MongoSerializer): id = serializers.CharField(read_only=True)
class SubCategorySerializer(MongoSerializer): id = serializers.CharField(read_only=True)
class HeroSerializer(serializers.ModelSerializer): 
    id = serializers.CharField(read_only=True)
    _id = serializers.CharField(source='id', read_only=True)

    class Meta:
        model = Hero
        fields = '__all__'

    def to_representation(self, instance):
        ret = super().to_representation(instance)
        if 'id' in ret: ret['_id'] = ret['id']
        return ret

    def update(self, instance, validated_data):
        validated_data.pop('id', None)
        validated_data.pop('_id', None)
        
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        
        instance.save()
        instance.refresh_from_db()
        return instance
class HeroLiteSerializer(MongoSerializer): id = serializers.CharField(read_only=True)
class ThemeSerializer(MongoSerializer): id = serializers.CharField(read_only=True)
class NavigationSerializer(MongoSerializer): id = serializers.CharField(read_only=True)
class PromotionSerializer(MongoSerializer): id = serializers.CharField(read_only=True)
class CouponSerializer(MongoSerializer): id = serializers.CharField(read_only=True)
class StorySerializer(MongoSerializer): id = serializers.CharField(read_only=True)
class StoryListSerializer(MongoSerializer): id = serializers.CharField(read_only=True)
class PolicySerializer(MongoSerializer): id = serializers.CharField(read_only=True)
class SupportTicketSerializer(MongoSerializer): id = serializers.CharField(read_only=True)
class BulkOrderSerializer(MongoSerializer): id = serializers.CharField(read_only=True)
class StockSerializer(MongoSerializer): product_id = serializers.CharField()
