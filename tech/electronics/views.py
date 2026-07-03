from django.shortcuts import render

def index(request):
    """Home page view"""
    return render(request, 'index.html')

def shop(request):
    """Shop/Products listing view"""
    return render(request, 'shop.html')

def product(request):
    """Product detail view"""
    return render(request, 'product.html')

def cart(request):
    """Shopping cart view"""
    return render(request, 'cart.html')

def contact(request):
    """Contact page view"""
    return render(request, 'contact.html')
