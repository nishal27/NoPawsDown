from django.contrib import admin
from .models import User, Pet, Adoption, Donation


@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ['username', 'email', 'role', 'phone', 'created_at']
    list_filter = ['role', 'created_at']
    search_fields = ['username', 'email', 'phone']


@admin.register(Pet)
class PetAdmin(admin.ModelAdmin):
    list_display = ['name', 'pet_type', 'breed', 'age', 'status', 'created_by', 'created_at']
    list_filter = ['pet_type', 'status', 'gender', 'created_at']
    search_fields = ['name', 'breed', 'description']
    readonly_fields = ['classification_result']


@admin.register(Adoption)
class AdoptionAdmin(admin.ModelAdmin):
    list_display = ['pet', 'user', 'status', 'application_date', 'reviewed_by']
    list_filter = ['status', 'application_date']
    search_fields = ['pet__name', 'user__username']


@admin.register(Donation)
class DonationAdmin(admin.ModelAdmin):
    list_display = ['id', 'user', 'amount', 'status', 'razorpay_order_id', 'created_at']
    list_filter = ['status', 'created_at']
    search_fields = ['razorpay_order_id', 'razorpay_payment_id', 'user__username']

