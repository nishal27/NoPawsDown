from rest_framework import viewsets, status, generics
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny, IsAdminUser
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from django.utils import timezone
from django.db import models
from datetime import datetime
import json

from .models import User, Pet, Adoption, Donation
from .serializers import (
    UserSerializer, UserProfileSerializer, PetSerializer, PetListSerializer,
    AdoptionSerializer, DonationSerializer, DonationCreateSerializer
)
from .permissions import IsAdminOrReadOnly, IsStaffOrReadOnly, IsOwnerOrStaff
from .utils import PetImageClassifier
from .razorpay_client import create_order, verify_payment, fetch_payment
from .mongodb_client import log_transaction


class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [IsAdminUser]
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def profile(self, request):
        """Get current user profile"""
        serializer = UserProfileSerializer(request.user)
        return Response(serializer.data)
    
    @action(detail=False, methods=['put', 'patch'], permission_classes=[IsAuthenticated])
    def update_profile(self, request):
        """Update current user profile"""
        serializer = UserProfileSerializer(request.user, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    """User registration endpoint"""
    serializer = UserSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserProfileSerializer(user).data,
            'refresh': str(refresh),
            'access': str(refresh.access_token),
        }, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):
    """User login endpoint"""
    username = request.data.get('username')
    password = request.data.get('password')
    
    if username and password:
        user = authenticate(username=username, password=password)
        if user:
            refresh = RefreshToken.for_user(user)
            return Response({
                'user': UserProfileSerializer(user).data,
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            })
        return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)
    return Response({'error': 'Username and password required'}, status=status.HTTP_400_BAD_REQUEST)


class PetViewSet(viewsets.ModelViewSet):
    queryset = Pet.objects.all()
    permission_classes = [IsAuthenticated]
    
    def get_serializer_class(self):
        if self.action == 'list':
            return PetListSerializer
        return PetSerializer
    
    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsAuthenticated(), IsStaffOrReadOnly()]
        return [IsAuthenticated()]
    
    def get_queryset(self):
        queryset = Pet.objects.all()
        
        # Filter by pet type
        pet_type = self.request.query_params.get('pet_type', None)
        if pet_type:
            queryset = queryset.filter(pet_type=pet_type)
        
        # Filter by status
        status_filter = self.request.query_params.get('status', None)
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        
        # Filter by location
        location = self.request.query_params.get('location', None)
        if location:
            queryset = queryset.filter(location__icontains=location)
        
        # Search by name or breed
        search = self.request.query_params.get('search', None)
        if search:
            queryset = queryset.filter(
                models.Q(name__icontains=search) | 
                models.Q(breed__icontains=search) | 
                models.Q(description__icontains=search)
            )
        
        return queryset
    
    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def classify_image(self, request, pk=None):
        """Classify pet image using OpenCV"""
        pet = self.get_object()
        
        if 'image' not in request.FILES:
            return Response({'error': 'No image provided'}, status=status.HTTP_400_BAD_REQUEST)
        
        image_file = request.FILES['image']
        classification_result = PetImageClassifier.classify_image(image_file)
        
        if 'error' in classification_result:
            return Response(classification_result, status=status.HTTP_400_BAD_REQUEST)
        
        # Update pet with classification result
        pet.classification_result = classification_result
        pet.save()
        
        return Response({
            'pet_id': pet.id,
            'classification': classification_result
        })
    
    @action(detail=False, methods=['post'], permission_classes=[IsAuthenticated])
    def classify(self, request):
        """Classify a pet image without saving to a pet"""
        if 'image' not in request.FILES:
            return Response({'error': 'No image provided'}, status=status.HTTP_400_BAD_REQUEST)
        
        image_file = request.FILES['image']
        classification_result = PetImageClassifier.classify_image(image_file)
        
        if 'error' in classification_result:
            return Response(classification_result, status=status.HTTP_400_BAD_REQUEST)
        
        return Response(classification_result)


class AdoptionViewSet(viewsets.ModelViewSet):
    queryset = Adoption.objects.all()
    serializer_class = AdoptionSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        
        # Users can only see their own adoptions unless they're staff
        if user.is_staff_role():
            return Adoption.objects.all()
        return Adoption.objects.filter(user=user)
    
    def get_permissions(self):
        if self.action in ['update', 'partial_update']:
            return [IsAuthenticated(), IsStaffOrReadOnly()]
        return [IsAuthenticated()]
    
    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated, IsStaffOrReadOnly])
    def approve(self, request, pk=None):
        """Approve an adoption application"""
        adoption = self.get_object()
        
        if adoption.status != 'pending':
            return Response(
                {'error': 'Adoption is not pending'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        adoption.status = 'approved'
        adoption.approval_date = timezone.now()
        adoption.reviewed_by = request.user
        adoption.save()
        
        # Update pet status
        adoption.pet.status = 'adopted'
        adoption.pet.save()
        
        return Response(AdoptionSerializer(adoption).data)
    
    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated, IsStaffOrReadOnly])
    def reject(self, request, pk=None):
        """Reject an adoption application"""
        adoption = self.get_object()
        
        if adoption.status != 'pending':
            return Response(
                {'error': 'Adoption is not pending'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        adoption.status = 'rejected'
        adoption.reviewed_by = request.user
        adoption.save()
        
        return Response(AdoptionSerializer(adoption).data)


class DonationViewSet(viewsets.ModelViewSet):
    queryset = Donation.objects.all()
    serializer_class = DonationSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        
        # Users can only see their own donations unless they're staff
        if user.is_staff_role():
            return Donation.objects.all()
        return Donation.objects.filter(user=user)
    
    @action(detail=False, methods=['post'], permission_classes=[IsAuthenticated])
    def create_order(self, request):
        """Create a Razorpay order for donation"""
        serializer = DonationCreateSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        amount = serializer.validated_data['amount']
        
        # Create Razorpay order
        order = create_order(amount, receipt=f"donation_{request.user.id}_{datetime.now().timestamp()}")
        
        if order is None:
            return Response(
                {'error': 'Failed to create payment order'}, 
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
        
        # Create donation record
        donation = Donation.objects.create(
            user=request.user,
            amount=amount,
            razorpay_order_id=order['id'],
            status='pending'
        )
        
        return Response({
            'donation_id': donation.id,
            'order_id': order['id'],
            'amount': amount,
            'key_id': request.get_host()  # Frontend will need to get this from settings
        })
    
    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def verify_payment(self, request, pk=None):
        """Verify Razorpay payment and update donation status"""
        donation = self.get_object()
        
        if donation.user != request.user:
            return Response(
                {'error': 'Unauthorized'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        payment_id = request.data.get('payment_id')
        signature = request.data.get('signature')
        
        if not payment_id or not signature:
            return Response(
                {'error': 'Payment ID and signature required'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Verify payment
        if verify_payment(donation.razorpay_order_id, payment_id, signature):
            donation.status = 'completed'
            donation.razorpay_payment_id = payment_id
            donation.razorpay_signature = signature
            donation.save()
            
            # Log transaction to MongoDB
            transaction_data = {
                'donation_id': donation.id,
                'user_id': donation.user.id,
                'username': donation.user.username,
                'amount': float(donation.amount),
                'razorpay_order_id': donation.razorpay_order_id,
                'razorpay_payment_id': payment_id,
                'status': 'completed',
                'timestamp': datetime.now().isoformat(),
            }
            
            log_transaction(transaction_data)
            donation.transaction_logged = True
            donation.save()
            
            return Response({
                'message': 'Payment verified successfully',
                'donation': DonationSerializer(donation).data
            })
        else:
            donation.status = 'failed'
            donation.save()
            return Response(
                {'error': 'Payment verification failed'}, 
                status=status.HTTP_400_BAD_REQUEST
            )


@api_view(['GET'])
@permission_classes([IsAuthenticated, IsStaffOrReadOnly])
def transaction_logs(request):
    """Get transaction logs from MongoDB"""
    from .mongodb_client import get_transaction_logs
    
    filters = {}
    user_id = request.query_params.get('user_id')
    if user_id:
        filters['user_id'] = int(user_id)
    
    logs = get_transaction_logs(filters=filters, limit=100)
    return Response({'logs': logs})

