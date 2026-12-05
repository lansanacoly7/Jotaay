"""API de l'administration intégrée au site : session Django, CSRF et permissions par rôle."""
import json

from django.contrib.admin.models import ADDITION, CHANGE, DELETION, LogEntry
from django.contrib.auth import authenticate, login, logout
from django.core.cache import cache
from django.db import models
from django.db.models import ProtectedError
from django.forms import modelform_factory
from django.http import JsonResponse
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.views.decorators.csrf import csrf_protect, ensure_csrf_cookie
from django.views.decorators.http import require_GET, require_http_methods, require_POST

from .models import Badge, Book, Category, Chapter, Episode, Series

WORK = ['code', 'title', 'genre', 'category', 'synopsis', 'badge', 'exclusive', 'status', 'publish_at',
        'banner', 'banner_url']
PART = ['number', 'title', 'is_free', 'price', 'status', 'publish_at']
# ressource : (modèle, champs modifiables, champ parent)
RESOURCES = {
    'series': (Series, WORK + ['year', 'poster', 'poster_url'], None),
    'episodes': (Episode, PART + ['series', 'duration', 'video', 'thumbnail', 'thumbnail_url'], 'series'),
    'books': (Book, WORK + ['author', 'cover', 'cover_url', 'color', 'series'], None),
    'chapters': (Chapter, PART + ['book', 'minutes', 'content'], 'book'),
    'categories': (Category, ['name', 'kind', 'position'], None),
    'badges': (Badge, ['name'], None),
}
MAX_ATTEMPTS = 5


def error(message, status, **extra):
    return JsonResponse({'error': message, **extra}, status=status)


def allowed(user, action, model):
    return user.is_active and user.is_staff and user.has_perm(f'catalog.{action}_{model._meta.model_name}')


def user_data(user):
    if not (user.is_authenticated and user.is_staff):
        return None
    return {'username': user.get_username(), 'name': user.get_full_name(),
            'business': [n for n in ('member', 'payment') if user.has_perm(f'business.view_{n}')], 'permissions': {
        name: [a for a in ('view', 'add', 'change', 'delete') if allowed(user, a, model)]
        for name, (model, _, _) in RESOURCES.items()
    }}


@require_GET
@ensure_csrf_cookie
def session(request):
    return JsonResponse({'user': user_data(request.user)})


@require_POST
@csrf_protect
def sign_in(request):
    try:
        body = json.loads(request.body)
        username, password = str(body['username']), str(body['password'])
    except (ValueError, KeyError, TypeError):
        return error('Requête invalide.', 400)
    key = f'login-failures:{username.lower()[:150]}'
    if cache.get(key, 0) >= MAX_ATTEMPTS:
        return error('Trop d’essais. Réessayez dans 15 minutes.', 429)
    user = authenticate(request, username=username, password=password)
    if user is None or not user.is_staff:
        cache.set(key, cache.get(key, 0) + 1, 15 * 60)
        return error('Identifiant ou mot de passe incorrect.', 401)
    cache.delete(key)
    login(request, user)
    return JsonResponse({'user': user_data(user)})


@require_POST
def sign_out(request):
    logout(request)
    return JsonResponse({'user': None})


def serialize(obj, fields):
    data = {'id': obj.pk, 'label': str(obj)}
    for name in fields:
        field = obj._meta.get_field(name)
        value = getattr(obj, field.attname)
        if isinstance(field, models.FileField):
            value = value.url if value else ''
        elif isinstance(field, models.DateTimeField):
            value = timezone.localtime(value).strftime('%Y-%m-%dT%H:%M') if value else ''
        data[name] = value
    return data


def save(request, model, fields, instance=None):
    flag = CHANGE if instance else ADDITION
    form = modelform_factory(model, fields=fields)(request.POST, request.FILES, instance=instance)
    if not form.is_valid():
        return error('Vérifiez les champs signalés.', 400,
                     fields={name: ' '.join(messages) for name, messages in form.errors.items()})
    obj = form.save()
    LogEntry.objects.log_actions(request.user.pk, [obj], flag, 'Depuis l’administration du site.',
                                 single_object=True)
    return JsonResponse(serialize(obj, fields), status=201 if flag == ADDITION else 200)


@require_http_methods(['GET', 'POST'])
def collection(request, resource):
    if resource not in RESOURCES:
        return error('Introuvable.', 404)
    model, fields, parent = RESOURCES[resource]
    if not allowed(request.user, 'add' if request.method == 'POST' else 'view', model):
        return error('Accès refusé.', 403)
    if request.method == 'POST':
        return save(request, model, fields)
    items = model.objects.all()
    if parent and request.GET.get(parent, '').isdigit():
        items = items.filter(**{f'{parent}_id': request.GET[parent]})
    return JsonResponse({'items': [serialize(obj, fields) for obj in items]})


@require_http_methods(['GET', 'POST', 'DELETE'])
def item(request, resource, pk):
    if resource not in RESOURCES:
        return error('Introuvable.', 404)
    model, fields, _ = RESOURCES[resource]
    action = {'GET': 'view', 'POST': 'change', 'DELETE': 'delete'}[request.method]
    if not allowed(request.user, action, model):
        return error('Accès refusé.', 403)
    obj = get_object_or_404(model, pk=pk)
    if request.method == 'GET':
        return JsonResponse(serialize(obj, fields))
    if request.method == 'POST':
        return save(request, model, fields, obj)
    label, key = str(obj), obj.pk
    try:
        obj.delete()
    except ProtectedError:
        return error('Impossible : cet élément est encore utilisé par du contenu.', 409)
    obj.pk = key
    LogEntry.objects.log_actions(request.user.pk, [obj], DELETION, f'Suppression de {label}', single_object=True)
    return JsonResponse({})
