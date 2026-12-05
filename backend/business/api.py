"""Statistiques, abonnés, paiements et compte de la personne connectée."""
import json
from collections import Counter
from datetime import timedelta

from django.contrib.auth import update_session_auth_hash
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from django.db.models import Count, Q, Sum
from django.http import JsonResponse
from django.utils import timezone
from django.views.decorators.http import require_GET, require_http_methods, require_POST

from catalog.admin_api import error
from catalog.models import Book, Episode, Series

from .models import Member, Payment

PERIODS = (7, 30, 90)


def staff(request, permission=None):
    user = request.user
    return user.is_active and user.is_staff and (permission is None or user.has_perm(permission))


def payment_data(payment):
    return {'id': payment.pk, 'member': payment.member.name, 'amount': payment.amount, 'coins': payment.coins,
            'method': payment.get_method_display(), 'status': payment.status,
            'status_label': payment.get_status_display(), 'date': timezone.localtime(payment.created_at).isoformat(),
            'demo': payment.is_demo}


@require_GET
def stats(request):
    if not staff(request):
        return error('Accès refusé.', 403)
    days = int(request.GET['days']) if request.GET.get('days') in map(str, PERIODS) else 30
    today = timezone.localdate()
    start = today - timedelta(days=days - 1)
    previous = start - timedelta(days=days)
    data = {'days': days, 'catalog': {
        'series': Series.objects.count(), 'episodes': Episode.objects.count(), 'books': Book.objects.count(),
        'videos': Episode.objects.exclude(video='').count(),
    }, 'demo': False}

    if request.user.has_perm('business.view_member'):
        data['members'] = {
            'total': Member.objects.count(), 'active': Member.objects.filter(is_active=True).count(),
            'new': Member.objects.filter(joined_at__date__gte=start).count(),
            'previous': Member.objects.filter(joined_at__date__gte=previous, joined_at__date__lt=start).count(),
        }
        data['demo'] = Member.objects.filter(is_demo=True).exists()

    if request.user.has_perm('business.view_payment'):
        paid = Payment.objects.filter(status='paid')
        current = paid.filter(created_at__date__gte=start)
        daily = Counter()
        for date, amount in current.values_list('created_at', 'amount'):
            daily[timezone.localtime(date).date()] += amount
        methods = {row['method']: row for row in current.values('method').annotate(total=Sum('amount'), n=Count('id'))}
        data['revenue'] = {
            'total': paid.aggregate(v=Sum('amount'))['v'] or 0,
            'period': sum(daily.values()),
            'previous': paid.filter(created_at__date__gte=previous, created_at__date__lt=start)
                            .aggregate(v=Sum('amount'))['v'] or 0,
            'count': current.count(),
            'failed': Payment.objects.filter(status='failed', created_at__date__gte=start).count(),
            'daily': [{'date': (start + timedelta(days=i)).isoformat(), 'amount': daily[start + timedelta(days=i)]}
                      for i in range(days)],
            'methods': sorted(({'label': label, 'amount': methods.get(key, {}).get('total', 0),
                                'count': methods.get(key, {}).get('n', 0)}
                               for key, label in Payment.Method.choices), key=lambda m: -m['amount']),
            'recent': [payment_data(p) for p in Payment.objects.select_related('member')[:6]],
        }
        data['demo'] = data['demo'] or Payment.objects.filter(is_demo=True).exists()
    return JsonResponse(data)


@require_GET
def members(request):
    if not staff(request, 'business.view_member'):
        return error('Accès refusé.', 403)
    rows = Member.objects.annotate(spent=Sum('payments__amount', filter=Q(payments__status='paid')))
    return JsonResponse({'items': [{
        'id': m.pk, 'name': m.name, 'email': m.email, 'city': m.city, 'active': m.is_active,
        'joined': timezone.localtime(m.joined_at).isoformat(), 'spent': m.spent or 0, 'demo': m.is_demo,
    } for m in rows]})


@require_GET
def payments(request):
    if not staff(request, 'business.view_payment'):
        return error('Accès refusé.', 403)
    return JsonResponse({'items': [payment_data(p) for p in Payment.objects.select_related('member')[:1000]]})


def body_of(request):
    try:
        body = json.loads(request.body)
        return body if isinstance(body, dict) else {}
    except ValueError:
        return {}


def profile_data(user):
    return {'username': user.username, 'first_name': user.first_name, 'last_name': user.last_name,
            'email': user.email, 'role': 'Super admin' if user.is_superuser else
            ', '.join(user.groups.values_list('name', flat=True)) or 'Équipe'}


@require_http_methods(['GET', 'POST'])
def profile(request):
    if not staff(request):
        return error('Accès refusé.', 403)
    user = request.user
    if request.method == 'POST':
        body = body_of(request)
        values = {name: str(body.get(name, '')).strip() for name in ('first_name', 'last_name', 'email')}
        if any(len(v) > 150 for v in values.values()):
            return error('Un champ est trop long.', 400)
        if values['email']:
            try:
                validate_email(values['email'])
            except ValidationError:
                return error('Adresse e-mail invalide.', 400)
        for name, value in values.items():
            setattr(user, name, value)
        user.save(update_fields=list(values))
    return JsonResponse(profile_data(user))


@require_POST
def password(request):
    if not staff(request):
        return error('Accès refusé.', 403)
    body = body_of(request)
    new = str(body.get('new', ''))
    if not request.user.check_password(str(body.get('current', ''))):
        return error('Le mot de passe actuel est incorrect.', 400)
    try:
        validate_password(new, request.user)
    except ValidationError as invalid:
        return error(' '.join(invalid.messages), 400)
    request.user.set_password(new)
    request.user.save(update_fields=['password'])
    update_session_auth_hash(request, request.user)
    return JsonResponse({})
