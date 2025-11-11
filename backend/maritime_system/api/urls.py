from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'ships', views.ShipViewSet)
router.register(r'gps', views.GPSDataViewSet)
router.register(r'fuel', views.FuelDataViewSet)
router.register(r'profiles', views.UserProfileViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('register/', views.register_user, name='register_user'),
    path('login/', views.login_user, name='login_user'),
    path('logout/', views.logout_user, name='logout_user'),
    path('simulate/', views.simulate_ship_data, name='simulate_ship_data'),
]
