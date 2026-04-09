from django.contrib import admin
from .models import (
    Product, MainCategory, SubCategory, Story, Hero, Page, Coupon, 
    Theme, Navigation, Policy, Order, Stock, 
    Promotion, SupportTicket
)

@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ('name', 'price', 'stock', 'is_active', 'main_category_id', 'subcategory_id')
    search_fields = ('name', 'description')
    list_filter = ('is_active', 'main_category_id', 'subcategory_id')

@admin.register(MainCategory)
class MainCategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug', 'is_active')
    search_fields = ('name', 'slug')

@admin.register(SubCategory)
class SubCategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'main_category_id', 'slug', 'is_active')
    list_filter = ('main_category_id', 'is_active')
    search_fields = ('name', 'slug')

@admin.register(Story)
class StoryAdmin(admin.ModelAdmin):
    list_display = ('title', 'subtitle', 'is_active')

@admin.register(Hero)
class HeroAdmin(admin.ModelAdmin):
    list_display = ('title', 'is_active')

@admin.register(Page)
class PageAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug', 'status', 'is_active')

@admin.register(Coupon)
class CouponAdmin(admin.ModelAdmin):
    list_display = ('code', 'discount_type', 'discount_value', 'is_active')

@admin.register(Theme)
class ThemeAdmin(admin.ModelAdmin):
    list_display = ('name', 'is_active')

@admin.register(Navigation)
class NavigationAdmin(admin.ModelAdmin):
    list_display = ('name',)

@admin.register(Policy)
class PolicyAdmin(admin.ModelAdmin):
    list_display = ('title', 'slug', 'is_active')

@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ('order_number', 'user_id', 'total_amount', 'status', 'created_at')
    list_filter = ('status', 'currency')

@admin.register(Stock)
class StockAdmin(admin.ModelAdmin):
    list_display = ('product_id', 'current_quantity', 'low_stock_threshold')

@admin.register(Promotion)
class PromotionAdmin(admin.ModelAdmin):
    list_display = ('title', 'target_type', 'is_active')

@admin.register(SupportTicket)
class SupportTicketAdmin(admin.ModelAdmin):
    list_display = ('id', 'user_id', 'issue_type', 'status', 'created_at')
    list_filter = ('status', 'issue_type')
