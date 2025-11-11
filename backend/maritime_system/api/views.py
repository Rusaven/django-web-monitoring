from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from rest_framework.decorators import action, api_view, permission_classes
from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from rest_framework.authtoken.models import Token
from .models import Ship, GPSData, FuelData, UserProfile
from .serializers import (
    UserSerializer,
    UserRegistrationSerializer,
    ShipSerializer,
    GPSDataSerializer,
    FuelDataSerializer,
    UserProfileSerializer,
)
from datetime import datetime, timedelta
import random

# -------- User Authentication -------- #

@api_view(['POST'])
def register_user(request):
    serializer = UserRegistrationSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        token, _ = Token.objects.get_or_create(user=user)
        return Response({'token': token.key, 'user': UserSerializer(user).data}, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
def login_user(request):
    username = request.data.get('username')
    password = request.data.get('password')
    user = authenticate(username=username, password=password)
    if not user:
        return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)
    token, _ = Token.objects.get_or_create(user=user)
    return Response({'token': token.key, 'user': UserSerializer(user).data})

@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def logout_user(request):
    request.auth.delete()
    return Response({'message': 'Logged out successfully'})

# -------- Ship Management -------- #

class ShipViewSet(viewsets.ModelViewSet):
    queryset = Ship.objects.all().order_by('id')
    serializer_class = ShipSerializer
    permission_classes = [permissions.IsAuthenticated]

# -------- GPS Data -------- #

class GPSDataViewSet(viewsets.ModelViewSet):
    queryset = GPSData.objects.all()
    serializer_class = GPSDataSerializer
    permission_classes = [permissions.IsAuthenticated]

# -------- Fuel Data -------- #

class FuelDataViewSet(viewsets.ModelViewSet):
    queryset = FuelData.objects.all()
    serializer_class = FuelDataSerializer
    permission_classes = [permissions.IsAuthenticated]

# -------- User Profile -------- #

class UserProfileViewSet(viewsets.ModelViewSet):
    queryset = UserProfile.objects.all()
    serializer_class = UserProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

# -------- Simulation Endpoints -------- #

@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def simulate_ship_data(request):
    """
    Create random GPS and Fuel data for selected ship
    """
    ship_id = request.data.get('ship_id')
    try:
        ship = Ship.objects.get(id=ship_id)
    except Ship.DoesNotExist:
        return Response({'error': 'Ship not found'}, status=status.HTTP_404_NOT_FOUND)

    # Generate random GPS
    lat = random.uniform(-90, 90)
    lon = random.uniform(-180, 180)
    speed = random.uniform(5, 25)
    course = random.uniform(0, 360)
    gps_data = GPSData.objects.create(
        ship=ship, latitude=lat, longitude=lon, speed=speed, course=course
    )

    # Generate random Fuel
    max_capacity = 5000
    fuel_level = random.uniform(1000, max_capacity)
    fuel_percentage = (fuel_level / max_capacity) * 100
    fuel_data = FuelData.objects.create(
        ship=ship, fuel_level=fuel_level, fuel_percentage=fuel_percentage, max_capacity=max_capacity
    )

    return Response({
        'gps': GPSDataSerializer(gps_data).data,
        'fuel': FuelDataSerializer(fuel_data).data
    }, status=status.HTTP_201_CREATED)
