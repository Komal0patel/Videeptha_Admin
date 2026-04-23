from rest_framework import generics, status, permissions
from .permissions import IsRoleBasedAdminOrReadOnly, IsSuperAdmin
import datetime
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Page, Product, MainCategory, SubCategory, Coupon, Story, Hero, Navigation, Theme, Policy, Promotion, SupportTicket, Order, Stock, BulkOrder, Banner
from .serializers import (
    PageSerializer, PageListSerializer, ProductSerializer, MainCategorySerializer, SubCategorySerializer, 
    CouponSerializer, StorySerializer, StoryListSerializer, HeroSerializer, HeroLiteSerializer, NavigationSerializer,
    ThemeSerializer, PolicySerializer, OrderSerializer, StockSerializer, PromotionSerializer,
    SupportTicketSerializer, BulkOrderSerializer, BannerSerializer
)
from accounts.models import AdminProfile
from .catalog_services import export_catalog_to_excel, import_catalog_from_excel
from django.http import HttpResponse

# --- CMS Management ---

class AdminPageListView(generics.ListCreateAPIView):
    queryset = Page.objects.all()
    serializer_class = PageSerializer
    permission_classes = [IsRoleBasedAdminOrReadOnly]

    def get_serializer_class(self):
        if self.request.method == 'GET':
            return PageListSerializer
        return PageSerializer

class AdminPageDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Page.objects.all()
    serializer_class = PageSerializer
    lookup_field = 'id'
    permission_classes = [IsRoleBasedAdminOrReadOnly]

class AdminProductListView(generics.ListCreateAPIView):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    permission_classes = [IsRoleBasedAdminOrReadOnly]

class AdminProductDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    lookup_field = 'id'
    permission_classes = [IsRoleBasedAdminOrReadOnly]

class AdminMainCategoryListView(generics.ListCreateAPIView):
    queryset = MainCategory.objects.all().order_by('order')
    serializer_class = MainCategorySerializer
    permission_classes = [IsRoleBasedAdminOrReadOnly]

class AdminMainCategoryDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = MainCategory.objects.all()
    serializer_class = MainCategorySerializer
    lookup_field = 'id'
    permission_classes = [IsRoleBasedAdminOrReadOnly]

class AdminSubCategoryListView(generics.ListCreateAPIView):
    serializer_class = SubCategorySerializer
    permission_classes = [IsRoleBasedAdminOrReadOnly]

    def get_queryset(self):
        queryset = SubCategory.objects.all().order_by('order')
        main_cat_id = self.request.query_params.get('main_category_id')
        if main_cat_id:
            queryset = queryset.filter(main_category_id=main_cat_id)
        return queryset

class AdminSubCategoryDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = SubCategory.objects.all()
    serializer_class = SubCategorySerializer
    lookup_field = 'id'
    permission_classes = [IsRoleBasedAdminOrReadOnly]

class BulkProductUpdateView(APIView):
    permission_classes = [IsRoleBasedAdminOrReadOnly]

    def post(self, request):
        product_ids = request.data.get('ids', [])
        updates = request.data.get('updates', {})
        
        if not product_ids:
            return Response({"error": "No product IDs provided"}, status=400)

        # Remove sensitive fields from updates
        updates.pop('id', None)
        updates.pop('_id', None)

        Product.objects.filter(id__in=product_ids).update(**updates)
        return Response({"status": "success", "count": len(product_ids)})

class AdminCouponListView(generics.ListCreateAPIView):
    queryset = Coupon.objects.all()
    serializer_class = CouponSerializer
    permission_classes = [IsRoleBasedAdminOrReadOnly]

class AdminCouponDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Coupon.objects.all()
    serializer_class = CouponSerializer
    lookup_field = 'id'
    permission_classes = [IsRoleBasedAdminOrReadOnly]

class AdminStoryListView(generics.ListCreateAPIView):
    queryset = Story.objects.all()
    serializer_class = StorySerializer
    permission_classes = [IsRoleBasedAdminOrReadOnly]

    def get_serializer_class(self):
        if self.request.method == 'GET':
            return StoryListSerializer
        return StorySerializer

class AdminStoryDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Story.objects.all()
    serializer_class = StorySerializer
    lookup_field = 'id'
    permission_classes = [IsRoleBasedAdminOrReadOnly]

class AdminHeroView(APIView):
    permission_classes = [IsRoleBasedAdminOrReadOnly]

    def get(self, request):
        hero = Hero.objects.first()
        if not hero:
            hero = Hero.objects.create(title="Welcome to Videeptha Foods")
        serializer = HeroSerializer(hero)
        return Response(serializer.data)

    def put(self, request):
        hero = Hero.objects.first()
        if not hero:
            hero = Hero.objects.create(title="Main Banner")
        serializer = HeroSerializer(hero, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class AdminNavigationDetailView(APIView):
    permission_classes = [IsRoleBasedAdminOrReadOnly]
    
    DEFAULT_NAV_ITEMS = [
        {"label": "Home", "link": "/", "order": 0, "is_active": True},
        {"label": "Products", "link": "/products", "order": 1, "is_active": True},
        {"label": "Our Stories", "link": "/page/our-stories", "order": 2, "is_active": True},
        {"label": "Policies", "link": "/policies", "order": 3, "is_active": True},
    ]

    def get(self, request):
        nav = Navigation.objects.first()
        if not nav:
            nav = Navigation.objects.create(name="Main Navigation", items=self.DEFAULT_NAV_ITEMS)
        elif not nav.items:
            nav.items = self.DEFAULT_NAV_ITEMS
            nav.save()
            
        serializer = NavigationSerializer(nav)
        return Response(serializer.data)

    def put(self, request):
        nav = Navigation.objects.first()
        if not nav:
            nav = Navigation.objects.create(name="Main Navigation", items=[])
        serializer = NavigationSerializer(nav, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class AdminThemeView(APIView):
    permission_classes = [IsRoleBasedAdminOrReadOnly]

    def get(self, request):
        theme = Theme.objects.first()
        if not theme:
            theme = Theme.objects.create(name="Global Theme")
        serializer = ThemeSerializer(theme)
        return Response(serializer.data)

    def patch(self, request):
        theme = Theme.objects.first()
        if not theme:
            theme = Theme.objects.create(name="Global Theme")
        serializer = ThemeSerializer(theme, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class AdminPolicyListView(generics.ListCreateAPIView):
    queryset = Policy.objects.all().order_by('order')
    serializer_class = PolicySerializer
    permission_classes = [IsRoleBasedAdminOrReadOnly]

class AdminPolicyDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Policy.objects.all()
    serializer_class = PolicySerializer
    lookup_field = 'id'
    permission_classes = [IsRoleBasedAdminOrReadOnly]

class AdminPromotionListView(generics.ListCreateAPIView):
    queryset = Promotion.objects.all().order_by('order')
    serializer_class = PromotionSerializer
    permission_classes = [IsRoleBasedAdminOrReadOnly]

class AdminPromotionDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Promotion.objects.all()
    serializer_class = PromotionSerializer
    lookup_field = 'id'
    permission_classes = [IsRoleBasedAdminOrReadOnly]

# --- Admin Transactional Views ---

class AdminOrderListView(generics.ListAPIView):
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # Admins see all orders
        if self.request.user.is_staff:
            return Order.objects.all().order_by('-created_at')
        return Order.objects.none()

class AdminOrderDetailView(generics.RetrieveUpdateAPIView):
    queryset = Order.objects.all()
    serializer_class = OrderSerializer
    lookup_field = 'id'
    permission_classes = [permissions.IsAuthenticated]

    # Admins can update order status

class AdminStockListView(generics.ListAPIView):
    queryset = Stock.objects.all()
    serializer_class = StockSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.is_staff:
            return Stock.objects.all()
        return Stock.objects.none()

class AdminStockUpdateView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request, product_id):
        if not request.user.is_staff:
            return Response({'error': 'Unauthorized'}, status=403)
        
        quantity = request.data.get('quantity') # Can be negative
        reason = request.data.get('reason', 'manual adjustment')
        
        from decimal import Decimal
        try:
            qty_decimal = Decimal(str(quantity))
        except Exception:
            return Response({'error': 'Invalid quantity decimal format'}, status=400)
            
        stock, created = Stock.objects.get_or_create(product_id=product_id)
        
        from .models import StockMovement
        # Cast to decimal to ensure DB compatibility
        stock.current_quantity = Decimal(str(stock.current_quantity)) + qty_decimal
        
        movement = {
            'quantity': str(qty_decimal),
            'reason': reason,
            'created_at': datetime.datetime.utcnow().isoformat()
        }
        stock.movements.append(movement)
        stock.updated_at = datetime.datetime.utcnow()
        stock.save()
        
        return Response(StockSerializer(stock).data)

class AdminSupportTicketListView(generics.ListAPIView):
    serializer_class = SupportTicketSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.is_staff:
            return SupportTicket.objects.all().order_by('-created_at')
        return SupportTicket.objects.none()

class AdminSupportTicketDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = SupportTicket.objects.all()
    serializer_class = SupportTicketSerializer
    lookup_field = 'id'
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, *args, **kwargs):
        # Specific admin logic for tickets
        message_content = request.data.get('message')
        if message_content and request.user.is_staff:
            ticket = self.get_object()
            new_message = {
                'role': 'admin',
                'content': message_content,
                'created_at': datetime.datetime.utcnow().isoformat()
            }
            ticket.conversations = list(ticket.conversations)
            ticket.conversations.append(new_message)
            ticket.updated_at = datetime.datetime.utcnow()
            ticket.save()
            return Response(SupportTicketSerializer(ticket).data)
        return super().partial_update(request, *args, **kwargs)

# --- Admin User Management ---

class AdminUserListView(APIView):
    permission_classes = [IsSuperAdmin]

    def get(self, request):
        admins = AdminProfile.objects.all()
        data = []
        for admin in admins:
            data.append({
                'id': str(admin.id),
                'email': admin.user.email,
                'user_type': admin.user_type,
                'full_name': admin.full_name or 'Admin',
                'created_at': admin.created_at
            })
        return Response(data)

    def post(self, request):
        email = request.data.get('email')
        password = request.data.get('password')
        user_type = request.data.get('user_type')
        full_name = request.data.get('full_name', 'Admin')

        if not all([email, password, user_type]):
            return Response({'error': 'Email, password, and role are required.'}, status=400)

        User = get_user_model()
        if User.objects.filter(email=email).exists():
            return Response({'error': 'A user with this email already exists.'}, status=400)

        user = User.objects.create(
            email=email,
            username=email.split('@')[0],
            is_staff=True,
            is_superuser=(user_type == 'super_admin')
        )
        user.set_password(password)
        user.save()

        profile = AdminProfile.objects.create(
            user=user,
            user_type=user_type,
            plain_email=email
        )
        profile.full_name = full_name
        profile.save()

        return Response({
            'id': str(profile.id),
            'email': user.email,
            'user_type': profile.user_type,
            'full_name': profile.full_name
        }, status=201)

class AdminUserDetailView(APIView):
    permission_classes = [IsSuperAdmin]

    def get_object(self, pk):
        from rest_framework.exceptions import NotFound
        try:
            return AdminProfile.objects.get(pk=pk)
        except AdminProfile.DoesNotExist:
            raise NotFound()

    def delete(self, request, pk):
        admin_profile = self.get_object(pk)
        if admin_profile.user == request.user:
            return Response({'error': 'You cannot delete yourself.'}, status=400)
        if admin_profile.user.email == 'ddevelop776@gmail.com':
            return Response({'error': 'The root developer account cannot be deleted.'}, status=400)
        admin_profile.user.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    def patch(self, request, pk):
        admin_profile = self.get_object(pk)
        user_type = request.data.get('user_type')
        if user_type:
            if admin_profile.user.email == 'ddevelop776@gmail.com' and user_type != 'super_admin':
                 return Response({'error': 'The root developer account must remain a super admin.'}, status=400)
            admin_profile.user_type = user_type
            admin_profile.user.is_superuser = (user_type == 'super_admin')
            admin_profile.user.save()
            admin_profile.save()
        password = request.data.get('password')
        if password:
            admin_profile.user.set_password(password)
            admin_profile.user.save()
        full_name = request.data.get('full_name')
        if full_name:
            admin_profile.full_name = full_name
            admin_profile.save()
        return Response({
            'id': str(admin_profile.id),
            'email': admin_profile.user.email,
            'user_type': admin_profile.user_type,
            'full_name': admin_profile.full_name
        })

class AdminBulkOrderListView(generics.ListAPIView):
    serializer_class = BulkOrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.is_staff:
            return BulkOrder.objects.all().order_by('-created_at')
        return BulkOrder.objects.none()

class AdminBannerListView(generics.ListCreateAPIView):
    queryset = Banner.objects.all().order_by('order')
    serializer_class = BannerSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

class AdminBannerDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Banner.objects.all()
    serializer_class = BannerSerializer
    lookup_field = 'id'
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

class AdminBulkOrderDetailView(generics.RetrieveUpdateAPIView):
    queryset = BulkOrder.objects.all()
    serializer_class = BulkOrderSerializer
    lookup_field = 'id'
    permission_classes = [permissions.IsAuthenticated]

class CatalogExportView(APIView):
    permission_classes = [IsRoleBasedAdminOrReadOnly]

    def get(self, request):
        try:
            excel_file = export_catalog_to_excel()
            response = HttpResponse(
                excel_file.read(),
                content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            )
            response['Content-Disposition'] = 'attachment; filename=videeptha_catalog.xlsx'
            return response
        except Exception as e:
            return Response({"error": str(e)}, status=500)

class CatalogImportView(APIView):
    permission_classes = [IsRoleBasedAdminOrReadOnly]

    def post(self, request):
        if 'file' not in request.FILES:
            return Response({"error": "No file uploaded"}, status=400)
        
        file = request.FILES['file']
        try:
            results = import_catalog_from_excel(file)
            return Response(results)
        except Exception as e:
            return Response({"error": str(e)}, status=500)
