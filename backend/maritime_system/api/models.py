from django.db import models
from django.contrib.auth.models import User

class Ship(models.Model):
    name = models.CharField(max_length=200)
    imo_number = models.CharField(max_length=20, unique=True)
    mmsi = models.CharField(max_length=20)
    flag = models.CharField(max_length=100)
    created_at = models.DateTimeField(auto_now_add=True)
    def __str__(self):
        return self.name

class GPSData(models.Model):
    ship = models.ForeignKey(Ship, on_delete=models.CASCADE, related_name='gps_data')
    latitude = models.FloatField()
    longitude = models.FloatField()
    speed = models.FloatField(help_text="Speed in knots")
    course = models.FloatField(help_text="Course in degrees")
    timestamp = models.DateTimeField(auto_now_add=True)
    class Meta:
        ordering = ['-timestamp']

class FuelData(models.Model):
    ship = models.ForeignKey(Ship, on_delete=models.CASCADE, related_name='fuel_data')
    fuel_level = models.FloatField()
    fuel_percentage = models.FloatField()
    max_capacity = models.FloatField()
    timestamp = models.DateTimeField(auto_now_add=True)
    class Meta:
        ordering = ['-timestamp']

class UserProfile(models.Model):
    ROLE_CHOICES = [
        ('admin', 'Administrator'),
        ('captain', 'Captain'),
        ('engineer', 'Engineer'),
        ('viewer', 'Viewer'),
    ]
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='viewer')
    ships = models.ManyToManyField(Ship, related_name='authorized_users')
    def __str__(self):
        return f"{self.user.username} - {self.role}"
