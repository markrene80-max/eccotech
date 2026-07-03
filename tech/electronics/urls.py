from django.urls import path
from . import views

app_name = 'electronics'

urlpatterns = [
    path('', views.index, name='index'),
    path('shop/', views.shop, name='shop'),
    path('product/', views.product, name='product'),
    path('cart/', views.cart, name='cart'),
    path('contact/', views.contact, name='contact'),
]
