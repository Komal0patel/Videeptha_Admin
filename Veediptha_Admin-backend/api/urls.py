from django.urls import path, include
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)
from . import views as admin_views
from .upload_views import ImageUploadView

urlpatterns = [
    # Auth & Tokens
    path('token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('accounts/', include('accounts.urls')),
    
    # Core CMS
    path('pages/', admin_views.AdminPageListView.as_view(), name='admin-page-list'),
    path('pages/<str:id>/', admin_views.AdminPageDetailView.as_view(), name='admin-page-detail'),
    path('products/', admin_views.AdminProductListView.as_view(), name='admin-product-list'),
    path('products/bulk-update/', admin_views.BulkProductUpdateView.as_view(), name='product-bulk-update'),
    path('products/export/', admin_views.CatalogExportView.as_view(), name='catalog-export'),
    path('products/import/', admin_views.CatalogImportView.as_view(), name='catalog-import'),
    path('products/<str:id>/', admin_views.AdminProductDetailView.as_view(), name='admin-product-detail'),
    
    path('main-categories/', admin_views.AdminMainCategoryListView.as_view(), name='admin-main-category-list'),
    path('main-categories/<str:id>/', admin_views.AdminMainCategoryDetailView.as_view(), name='admin-main-category-detail'),
    path('sub-categories/', admin_views.AdminSubCategoryListView.as_view(), name='admin-sub-category-list'),
    path('sub-categories/<str:id>/', admin_views.AdminSubCategoryDetailView.as_view(), name='admin-sub-category-detail'),
    
    path('coupons/', admin_views.AdminCouponListView.as_view(), name='admin-coupon-list'),
    path('coupons/<str:id>/', admin_views.AdminCouponDetailView.as_view(), name='admin-coupon-detail'),
    path('stories/', admin_views.AdminStoryListView.as_view(), name='admin-story-list'),
    path('stories/<str:id>/', admin_views.AdminStoryDetailView.as_view(), name='admin-story-detail'),
    path('hero/', admin_views.AdminHeroView.as_view(), name='admin-hero'),
    path('navigation/', admin_views.AdminNavigationDetailView.as_view(), name='admin-navigation'),
    path('theme/', admin_views.AdminThemeView.as_view(), name='admin-theme'),
    path('policies/', admin_views.AdminPolicyListView.as_view(), name='admin-policy-list'),
    path('policies/<str:id>/', admin_views.AdminPolicyDetailView.as_view(), name='admin-policy-detail'),
    
    # Management
    path('orders/', admin_views.AdminOrderListView.as_view(), name='admin-order-list'),
    path('orders/<str:id>/', admin_views.AdminOrderDetailView.as_view(), name='admin-order-detail'),
    path('stock/', admin_views.AdminStockListView.as_view(), name='admin-stock-list'),
    path('stock/<str:product_id>/update/', admin_views.AdminStockUpdateView.as_view(), name='admin-stock-update'),
    path('promotions/', admin_views.AdminPromotionListView.as_view(), name='admin-promotion-list'),
    path('promotions/<str:id>/', admin_views.AdminPromotionDetailView.as_view(), name='admin-promotion-detail'),
    path('support-tickets/', admin_views.AdminSupportTicketListView.as_view(), name='admin-support-ticket-list'),
    path('support-tickets/<str:id>/', admin_views.AdminSupportTicketDetailView.as_view(), name='admin-support-ticket-detail'),
    path('admins/', admin_views.AdminUserListView.as_view(), name='admin-user-list'),
    path('admins/<str:pk>/', admin_views.AdminUserDetailView.as_view(), name='admin-user-detail'),
    
    path('bulk-orders/', admin_views.AdminBulkOrderListView.as_view(), name='admin-bulk-order-list'),
    path('bulk-orders/<str:id>/', admin_views.AdminBulkOrderDetailView.as_view(), name='admin-bulk-order-detail'),
    path('banners/', admin_views.AdminBannerListView.as_view(), name='admin-banner-list'),
    path('banners/<str:id>/', admin_views.AdminBannerDetailView.as_view(), name='admin-banner-detail'),
    
    # Utility
    path('upload/', ImageUploadView.as_view(), name='image-upload'),
]

