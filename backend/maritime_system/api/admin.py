from django.contrib import admin
from .models import Ship, GPSData, FuelData, UserProfile

@admin.register(Ship)
class ShipAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'imo_number', 'mmsi', 'flag', 'created_at')
    search_fields = ('name', 'imo_number', 'mmsi')

@admin.register(GPSData)
class GPSDataAdmin(admin.ModelAdmin):
    list_display = ('ship', 'latitude', 'longitude', 'speed', 'course', 'timestamp')
    list_filter = ('ship',)

@admin.register(FuelData)
class FuelDataAdmin(admin.ModelAdmin):
    list_display = ('ship', 'fuel_level', 'fuel_percentage', 'max_capacity', 'timestamp')
    list_filter = ('ship',)

@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'role')
    list_filter = ('role',)
