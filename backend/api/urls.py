from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    UserViewSet, PetViewSet, AdoptionViewSet, DonationViewSet,
    register, login, transaction_logs
)

router = DefaultRouter()
router.register(r'users', UserViewSet, basename='user')
router.register(r'pets', PetViewSet, basename='pet')
router.register(r'adoptions', AdoptionViewSet, basename='adoption')
router.register(r'donations', DonationViewSet, basename='donation')

urlpatterns = [
    path('', include(router.urls)),
    path('auth/register/', register, name='register'),
    path('auth/login/', login, name='login'),
    path('auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('transactions/logs/', transaction_logs, name='transaction_logs'),
]

