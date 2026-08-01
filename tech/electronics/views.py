import uuid

from django.conf import settings
from django.core.cache import cache
from django.http import JsonResponse
from django.shortcuts import render, redirect
from django.urls import reverse

SHARE_LINK_TTL_SECONDS = 3600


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


def create_share_link(request):
    """Create a short-lived share link for the current page."""
    target_path = request.GET.get('url') or request.path
    token = uuid.uuid4().hex
    cache_key = f'share-link:{token}'
    cache.set(cache_key, target_path, timeout=SHARE_LINK_TTL_SECONDS)

    public_base_url = getattr(settings, 'PUBLIC_BASE_URL', '').rstrip('/')
    if public_base_url:
        base_url = public_base_url
    else:
        base_url = request.build_absolute_uri('/')

    share_url = f"{base_url.rstrip('/')}{reverse('electronics:share_redirect', kwargs={'token': token})}"
    return JsonResponse({
        'share_url': share_url,
        'expires_in': SHARE_LINK_TTL_SECONDS,
    })


def share_redirect(request, token):
    """Resolve a temporary share token and redirect to its target page."""
    target_path = cache.get(f'share-link:{token}')
    if not target_path:
        return render(request, 'share_expired.html', status=404)
    return redirect(target_path)
