from django.contrib import admin

from Fci_App.models import Crop, Crop_register, Transaction, User

admin.site.site_header = "Kisaan ki Mandi administration"
admin.site.site_title = "Kisaan ki Mandi"


@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ("id", "username", "role", "dealer_type", "city", "state", "date_joined")
    list_filter = ("role", "dealer_type", "state")
    search_fields = ("id", "username", "city")
    exclude = ("password",)


@admin.register(Crop)
class CropAdmin(admin.ModelAdmin):
    list_display = ("name", "msp", "season")
    list_editable = ("msp",)
    list_filter = ("season",)
    search_fields = ("name",)


@admin.register(Crop_register)
class CropRegisterAdmin(admin.ModelAdmin):
    list_display = ("id", "name", "quantity", "farmer_name", "farmer_city", "dealer_type", "status", "created_at")
    list_filter = ("status", "dealer_type", "name")
    search_fields = ("farmer_name", "farmer_city", "name")


@admin.register(Transaction)
class TransactionAdmin(admin.ModelAdmin):
    list_display = ("id", "crop_register", "farmer", "dealer", "price", "status", "created_at")
    list_filter = ("status",)
    search_fields = ("farmer__username", "dealer__username")
