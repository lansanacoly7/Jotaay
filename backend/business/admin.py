from django.contrib import admin

from .models import Member, Payment


@admin.register(Member)
class MemberAdmin(admin.ModelAdmin):
    list_display = ['name', 'email', 'city', 'joined_at', 'is_active', 'is_demo']
    search_fields = ['name', 'email']


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ['created_at', 'member', 'amount', 'method', 'status', 'is_demo']
    list_filter = ['status', 'method', 'is_demo']
