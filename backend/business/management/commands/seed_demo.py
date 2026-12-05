"""Abonnés et paiements FICTIFS, marqués is_demo. --clear les supprime."""
import random
from datetime import timedelta

from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone

from business.models import Member, Payment

FIRST = ['Awa', 'Moussa', 'Fatou', 'Ibrahima', 'Aminata', 'Cheikh', 'Mariama', 'Ousmane', 'Khady', 'Modou',
         'Ndeye', 'Abdou', 'Coumba', 'Pape', 'Sokhna', 'Lamine']
LAST = ['Diop', 'Ndiaye', 'Fall', 'Sow', 'Diallo', 'Sy', 'Ba', 'Gueye', 'Sarr', 'Faye']
CITIES = ['Dakar', 'Thiès', 'Saint-Louis', 'Touba', 'Ziguinchor', 'Mbour', 'Kaolack']
PACKS = [(300, 30), (500, 55), (1000, 120), (2000, 260)]


class Command(BaseCommand):
    help = 'Crée des abonnés et paiements fictifs pour la démonstration.'

    def add_arguments(self, parser):
        parser.add_argument('--clear', action='store_true', help='Supprimer les données de démonstration.')

    @transaction.atomic
    def handle(self, *args, clear=False, **options):
        Payment.objects.filter(is_demo=True).delete()
        Member.objects.filter(is_demo=True, payments__isnull=True).delete()
        if clear:
            self.stdout.write('Données de démonstration supprimées.')
            return
        rng, now = random.Random(7), timezone.now()
        for i in range(240):
            first, last = rng.choice(FIRST), rng.choice(LAST)
            joined = now - timedelta(days=int(180 * rng.random() ** 1.6), minutes=rng.randrange(1440))
            member = Member.objects.create(name=f'{first} {last}', email=f'demo{i}@example.com', is_demo=True,
                                           city=rng.choice(CITIES), joined_at=joined, is_active=rng.random() > .12)
            for _ in range(rng.choice([0, 1, 1, 2, 3, 5])):
                amount, coins = rng.choices(PACKS, [3, 5, 3, 1])[0]
                Payment.objects.create(
                    member=member, amount=amount, coins=coins, is_demo=True,
                    method=rng.choices(['wave', 'orange', 'card'], [55, 35, 10])[0],
                    status=rng.choices(['paid', 'failed', 'refunded'], [92, 6, 2])[0],
                    created_at=joined + (now - joined) * rng.random())
        self.stdout.write(f'{Member.objects.count()} abonnés, {Payment.objects.count()} paiements (fictifs).')
