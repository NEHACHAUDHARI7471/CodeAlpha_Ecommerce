from django.urls import path
from . import views

urlpatterns = [
    path('products/', views.product_list),
    path('orders/', views.place_order),

    path('register/', views.register_user),
    path('login/', views.login_user),
    path('logout/', views.logout_user),
]