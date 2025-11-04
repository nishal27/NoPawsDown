from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from .models import User, Pet, Adoption, Donation


class UserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True, validators=[validate_password])
    password2 = serializers.CharField(write_only=True, required=True, label='Confirm Password')
    
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'password', 'password2', 'role', 'phone', 'address', 'first_name', 'last_name']
        read_only_fields = ['id', 'role']
    
    def validate(self, attrs):
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({"password": "Password fields didn't match."})
        return attrs
    
    def create(self, validated_data):
        validated_data.pop('password2')
        password = validated_data.pop('password')
        user = User.objects.create(**validated_data)
        user.set_password(password)
        user.save()
        return user


class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'role', 'phone', 'address', 'first_name', 'last_name', 'date_joined']
        read_only_fields = ['id', 'username', 'role', 'date_joined']


class PetSerializer(serializers.ModelSerializer):
    created_by_username = serializers.CharField(source='created_by.username', read_only=True)
    
    class Meta:
        model = Pet
        fields = [
            'id', 'name', 'pet_type', 'breed', 'age', 'gender', 'description',
            'image', 'status', 'location', 'created_by', 'created_by_username',
            'created_at', 'updated_at', 'classification_result'
        ]
        read_only_fields = ['id', 'created_by', 'created_at', 'updated_at', 'classification_result']
    
    def create(self, validated_data):
        validated_data['created_by'] = self.context['request'].user
        return super().create(validated_data)


class PetListSerializer(serializers.ModelSerializer):
    created_by_username = serializers.CharField(source='created_by.username', read_only=True)
    
    class Meta:
        model = Pet
        fields = [
            'id', 'name', 'pet_type', 'breed', 'age', 'gender', 'description',
            'image', 'status', 'location', 'created_by_username', 'created_at'
        ]


class AdoptionSerializer(serializers.ModelSerializer):
    pet_details = PetListSerializer(source='pet', read_only=True)
    user_details = UserProfileSerializer(source='user', read_only=True)
    reviewed_by_username = serializers.CharField(source='reviewed_by.username', read_only=True)
    
    class Meta:
        model = Adoption
        fields = [
            'id', 'pet', 'pet_details', 'user', 'user_details', 'status',
            'application_date', 'approval_date', 'notes', 'reviewed_by', 'reviewed_by_username'
        ]
        read_only_fields = ['id', 'user', 'application_date', 'approval_date', 'reviewed_by']
    
    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)


class DonationSerializer(serializers.ModelSerializer):
    user_details = UserProfileSerializer(source='user', read_only=True)
    
    class Meta:
        model = Donation
        fields = [
            'id', 'user', 'user_details', 'amount', 'razorpay_order_id',
            'razorpay_payment_id', 'status', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'user', 'razorpay_order_id', 'razorpay_payment_id', 'status', 'created_at', 'updated_at']


class DonationCreateSerializer(serializers.Serializer):
    amount = serializers.DecimalField(max_digits=10, decimal_places=2, min_value=1.0)

