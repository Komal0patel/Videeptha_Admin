from django.db import models
import uuid
from django.utils import timezone
from django_mongodb_backend.fields import ObjectIdAutoField

class Block(models.Model):
    id = models.CharField(max_length=100, primary_key=True)
    type = models.CharField(max_length=50)
    content = models.JSONField(default=dict, blank=True)
    styles = models.JSONField(default=dict, blank=True)
    animations = models.JSONField(default=dict, blank=True)
    visibility = models.JSONField(default=dict, blank=True)

    class Meta:
        abstract = True

class Section(models.Model):
    id = models.CharField(max_length=100, primary_key=True)
    layout = models.CharField(max_length=50)
    styles = models.JSONField(default=dict, blank=True)
    blocks = models.JSONField(default=list, blank=True)
    order = models.IntegerField(default=0)

    class Meta:
        abstract = True

class Page(models.Model):
    id = ObjectIdAutoField(primary_key=True)
    name = models.CharField(max_length=255)
    slug = models.SlugField(unique=True)
    meta_title = models.CharField(max_length=255, blank=True, null=True)
    meta_description = models.TextField(blank=True, null=True)
    layout = models.CharField(max_length=50, default="default")
    is_active = models.BooleanField(default=True)
    status = models.CharField(max_length=20, default="draft")
    sections = models.JSONField(default=list, blank=True)
    version = models.IntegerField(default=1)

    class Meta:
        db_table = 'pages'

    def __str__(self):
        return self.name

class MainCategory(models.Model):
    id = ObjectIdAutoField(primary_key=True)
    name = models.CharField(max_length=255)
    slug = models.SlugField(unique=True)
    description = models.TextField(blank=True, null=True)
    media_url = models.TextField(blank=True, null=True)
    media_type = models.CharField(max_length=20, default="image")
    is_active = models.BooleanField(default=True)
    order = models.IntegerField(default=0)

    class Meta:
        db_table = 'main_categories'

    def __str__(self):
        return self.name

class SubCategory(models.Model):
    id = ObjectIdAutoField(primary_key=True)
    main_category_id = models.CharField(max_length=100) # Reference to MainCategory
    name = models.CharField(max_length=255)
    slug = models.SlugField(unique=True)
    description = models.TextField(blank=True, null=True)
    media_url = models.TextField(blank=True, null=True)
    media_type = models.CharField(max_length=20, default="image")
    is_active = models.BooleanField(default=True)
    order = models.IntegerField(default=0)

    class Meta:
        db_table = 'sub_categories'

    def __str__(self):
        return self.name

class Product(models.Model):
    id = ObjectIdAutoField(primary_key=True)
    name = models.CharField(max_length=255)
    description = models.TextField(blank=True, null=True)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    discount_price = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    stock = models.IntegerField()
    images = models.JSONField(default=list)
    main_category_id = models.CharField(max_length=100, blank=True, null=True)
    subcategory_id = models.CharField(max_length=100, blank=True, null=True)
    category_ids = models.JSONField(default=list) # Legacy/Multi-mapping
    attributes = models.JSONField(default=dict)
    videos = models.JSONField(default=list, blank=True)
    is_active = models.BooleanField(default=True)
    is_media_hidden = models.BooleanField(default=False)

    class Meta:
        db_table = 'products'

    def __str__(self):
        return self.name

class Coupon(models.Model):
    id = ObjectIdAutoField(primary_key=True)
    code = models.CharField(max_length=50, unique=True)
    discount_type = models.CharField(max_length=20)
    discount_value = models.DecimalField(max_digits=10, decimal_places=2)
    min_cart_value = models.DecimalField(max_digits=10, decimal_places=2)
    expiry_date = models.DateTimeField(null=True, blank=True)
    usage_limit = models.IntegerField(null=True, blank=True)
    usage_count = models.IntegerField(default=0)
    is_active = models.BooleanField(default=True)
    applied_to = models.JSONField(default=dict)

    class Meta:
        db_table = 'coupons'

    def __str__(self):
        return self.code

class Theme(models.Model):
    id = ObjectIdAutoField(primary_key=True)
    name = models.CharField(max_length=255)
    colors = models.JSONField(default=dict)
    dark_mode_colors = models.JSONField(default=dict, blank=True, null=True)
    light_mode_colors = models.JSONField(default=dict, blank=True, null=True)
    button_styles = models.JSONField(default=dict, blank=True, null=True)
    typography = models.JSONField(default=dict)
    animation_defaults = models.JSONField(default=dict, blank=True, null=True)
    global_background = models.JSONField(default=dict, blank=True, null=True)
    bg_blur = models.IntegerField(default=0, help_text="Background blur amount (0-100px)")
    bg_brightness = models.IntegerField(default=100, help_text="Background brightness percentage")
    is_active = models.BooleanField(default=True)
    logo_url = models.TextField(blank=True, null=True)
    favicon_url = models.TextField(blank=True, null=True)

    class Meta:
        db_table = 'theme'

    def __str__(self):
        return self.name

class Story(models.Model):
    id = ObjectIdAutoField(primary_key=True)
    title = models.CharField(max_length=255)
    subtitle = models.CharField(max_length=255, blank=True, null=True)
    thumbnailImage = models.TextField(blank=True, null=True)
    heroImage = models.TextField(blank=True, null=True)
    shortExcerpt = models.TextField(blank=True, null=True)
    fullStoryContent = models.JSONField(default=list)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = 'stories'

    def __str__(self):
        return self.title

class Hero(models.Model):
    id = ObjectIdAutoField(primary_key=True)
    title = models.CharField(max_length=255)
    subtitle = models.CharField(max_length=255, blank=True, null=True)
    description = models.TextField(blank=True, null=True)
    backgroundImage = models.TextField(blank=True, null=True)
    videoUrl = models.TextField(blank=True, null=True)
    bg_type = models.CharField(max_length=50, default='image')
    bg_gradient = models.JSONField(default=dict)
    alignment = models.CharField(max_length=50, default='center')
    content_x = models.IntegerField(default=50)
    content_y = models.IntegerField(default=50)
    bg_blur = models.IntegerField(default=0)
    bg_brightness = models.IntegerField(default=100)
    title_font = models.CharField(max_length=100, default='Outfit')
    title_color = models.CharField(max_length=50, default='#ffffff')
    title_size = models.CharField(max_length=50, default='text-5xl')
    subtitle_font = models.CharField(max_length=100, default='Outfit')
    subtitle_size = models.CharField(max_length=50, default='text-xl')
    subtitle_color = models.CharField(max_length=50, default='#ffffff')
    description_color = models.CharField(max_length=50, default='#ffffff')
    ctaText = models.CharField(max_length=100, blank=True, null=True)
    ctaLink = models.CharField(max_length=255, blank=True, null=True)
    secondaryCtaText = models.CharField(max_length=100, blank=True, null=True)
    secondaryCtaLink = models.CharField(max_length=255, blank=True, null=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = 'heroes'

    def __str__(self):
        return self.title

class Banner(models.Model):
    id = ObjectIdAutoField(primary_key=True)
    title = models.CharField(max_length=255)
    subtitle = models.CharField(max_length=255, blank=True, null=True)
    description = models.TextField(blank=True, null=True)
    images = models.JSONField(default=list) # List of 5-6 image URLs
    titleTopGap = models.CharField(max_length=20, blank=True, null=True)
    titleBottomGap = models.CharField(max_length=20, blank=True, null=True)
    subtitleTopGap = models.CharField(max_length=20, blank=True, null=True)
    subtitleBottomGap = models.CharField(max_length=20, blank=True, null=True)
    descriptionTopGap = models.CharField(max_length=20, blank=True, null=True)
    descriptionBottomGap = models.CharField(max_length=20, blank=True, null=True)
    ctaText = models.CharField(max_length=100, blank=True, null=True)
    ctaLink = models.CharField(max_length=255, blank=True, null=True)
    ctaTextColor = models.CharField(max_length=50, default='#000000', blank=True, null=True)
    ctaBgColor = models.CharField(max_length=50, default='#ffffff', blank=True, null=True)
    videoUrl = models.CharField(max_length=255, blank=True, null=True)  # Optional video URL for banner
    is_active = models.BooleanField(default=True)
    order = models.IntegerField(default=0)
    speed = models.IntegerField(default=2000) # Rotation speed in ms
    titleColor = models.CharField(max_length=50, default='#ffffff', blank=True, null=True)
    subtitleColor = models.CharField(max_length=50, default='#cccccc', blank=True, null=True)
    descriptionColor = models.CharField(max_length=50, default='#999999', blank=True, null=True)
    titleSize = models.CharField(max_length=50, default='text-5xl', blank=True, null=True)
    subtitleSize = models.CharField(max_length=50, default='text-xl', blank=True, null=True)
    descriptionSize = models.CharField(max_length=50, default='text-base', blank=True, null=True)
    titleSpacing = models.CharField(max_length=50, default='tracking-tighter', blank=True, null=True)
    subtitleSpacing = models.CharField(max_length=50, default='tracking-[0.4em]', blank=True, null=True)
    descriptionSpacing = models.CharField(max_length=50, default='tracking-normal', blank=True, null=True)
    titleFont = models.CharField(max_length=100, default='Outfit', blank=True, null=True)
    subtitleFont = models.CharField(max_length=100, default='Outfit', blank=True, null=True)
    descriptionFont = models.CharField(max_length=100, default='Outfit', blank=True, null=True)
    show_leaf = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'banners'

    def __str__(self):
        return self.title

class NavigationItem(models.Model):
    label = models.CharField(max_length=100)
    link = models.CharField(max_length=255)
    order = models.IntegerField(default=0)
    is_active = models.BooleanField(default=True)

    class Meta:
        abstract = True

class Navigation(models.Model):
    id = ObjectIdAutoField(primary_key=True)
    name = models.CharField(max_length=255)
    items = models.JSONField(default=list)

    class Meta:
        db_table = 'navigation'

    def __str__(self):
        return self.name

class Policy(models.Model):
    id = ObjectIdAutoField(primary_key=True)
    title = models.CharField(max_length=255)
    slug = models.SlugField(unique=True)
    content = models.TextField(blank=True, default='')
    order = models.IntegerField(default=0)
    is_active = models.BooleanField(default=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'policies'

    def __str__(self):
        return self.title

class OrderItem(models.Model):
    product_id = models.CharField(max_length=100)
    product_name = models.CharField(max_length=255)
    quantity = models.IntegerField()
    price_at_purchase = models.DecimalField(max_digits=10, decimal_places=2)
    subtotal = models.DecimalField(max_digits=10, decimal_places=2)

    class Meta:
        abstract = True

class Order(models.Model):
    id = ObjectIdAutoField(primary_key=True)
    user_id = models.CharField(max_length=100)
    order_number = models.CharField(max_length=50, unique=True)
    items = models.JSONField(default=list)
    total_amount = models.DecimalField(max_digits=10, decimal_places=2)
    currency = models.CharField(max_length=10)
    status = models.CharField(max_length=20)
    shipping_address = models.JSONField(default=dict)
    payment_details = models.JSONField(default=dict, blank=True, null=True)
    device_location = models.JSONField(default=dict, blank=True, null=True)
    admin_notes = models.TextField(blank=True, null=True, default="")
    transportation_info = models.JSONField(default=dict, blank=True, null=True)
    delivery_time_estimate = models.CharField(max_length=100, blank=True, null=True, default="")
    tracking_link = models.URLField(max_length=500, blank=True, null=True, default="")
    customer_phone = models.CharField(max_length=20, blank=True, null=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'orders'

    def __str__(self):
        return self.order_number

class StockMovement(models.Model):
    quantity = models.IntegerField()
    reason = models.CharField(max_length=255)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        abstract = True

class Stock(models.Model):
    UNIT_CHOICES = [
        ('kg', 'Kilograms'),
        ('liter', 'Liters'),
        ('pcs', 'Pieces'),
    ]
    id = ObjectIdAutoField(primary_key=True)
    product_id = models.CharField(max_length=100, unique=True)
    current_quantity = models.DecimalField(max_digits=12, decimal_places=3, default=0.0)
    low_stock_threshold = models.DecimalField(max_digits=12, decimal_places=3, default=7.0)
    unit = models.CharField(max_length=10, choices=UNIT_CHOICES, default='pcs')
    movements = models.JSONField(default=list, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'stock'

    def __str__(self):
        return f"Stock for {self.product_id}"

class Promotion(models.Model):
    id = ObjectIdAutoField(primary_key=True)
    title = models.CharField(max_length=255)
    subtitle = models.CharField(max_length=255, blank=True, null=True)
    description = models.TextField(blank=True, null=True)
    ctaText = models.CharField(max_length=100, default="Learn More")
    ctaLink = models.CharField(max_length=255, default="/products")
    
    title_font = models.CharField(max_length=100, default="Outfit", blank=True, null=True)
    title_size = models.CharField(max_length=100, default="text-6xl", blank=True, null=True)
    title_color = models.CharField(max_length=20, default="#ffffff", blank=True, null=True)
    subtitle_font = models.CharField(max_length=100, default="Outfit", blank=True, null=True)
    subtitle_size = models.CharField(max_length=100, default="text-xs", blank=True, null=True)
    subtitle_color = models.CharField(max_length=20, default="#4ade80", blank=True, null=True)
    
    target_type = models.CharField(max_length=20, default="all")
    target_ids = models.JSONField(default=list, blank=True)
    coupon_code = models.CharField(max_length=50, blank=True, null=True)
    
    background_type = models.CharField(max_length=20, default="color")
    background_image = models.TextField(blank=True, null=True)
    background_video = models.TextField(blank=True, null=True)
    background_color = models.CharField(max_length=20, default="#ffffff", blank=True, null=True)
    background_gradient = models.JSONField(default=dict, blank=True, null=True)
    is_active = models.BooleanField(default=True)
    order = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'promotions'

    def __str__(self):
        return self.title

class SupportTicket(models.Model):
    id = ObjectIdAutoField(primary_key=True)
    user_id = models.CharField(max_length=100)
    issue_type = models.CharField(max_length=100)
    description = models.TextField()
    other_description = models.TextField(blank=True, null=True)
    media_urls = models.JSONField(default=list, blank=True)
    status = models.CharField(max_length=20, default="open")
    conversations = models.JSONField(default=list, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'support_tickets'

    def __str__(self):
        return f"Ticket {self.id} ({self.status})"

class BulkOrder(models.Model):
    id = ObjectIdAutoField(primary_key=True)
    user_id = models.CharField(max_length=100)
    order_number = models.CharField(max_length=50, unique=True)
    items = models.JSONField(default=list)
    total_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0.0)
    negotiated_price = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    currency = models.CharField(max_length=10, default="INR")
    status = models.CharField(max_length=50) # Overall status
    bulk_status = models.CharField(max_length=50, default="Pending Review") # Internal status
    shipping_address = models.JSONField(default=dict)
    
    # Manager & Logistics Confirmation
    manager_instructions = models.TextField(blank=True, null=True, default="")
    confirmed_delivery_date = models.DateField(null=True, blank=True)
    confirmed_delivery_time = models.CharField(max_length=100, blank=True, null=True, default="")
    transportation_info = models.JSONField(default=dict)
    tracking_link = models.URLField(max_length=500, blank=True, null=True)
    is_completed = models.BooleanField(default=False)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'bulk_orders'

    def __str__(self):
        return f"Bulk Order {self.order_number}"
