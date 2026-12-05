from django.db import models
from django.utils import timezone


class Member(models.Model):
    name = models.CharField('nom', max_length=120)
    email = models.EmailField(unique=True)
    city = models.CharField('ville', max_length=80, blank=True)
    joined_at = models.DateTimeField('inscrit le', default=timezone.now)
    is_active = models.BooleanField('actif', default=True)
    is_demo = models.BooleanField('donnée de démonstration', default=False)

    class Meta:
        verbose_name = 'abonné'
        ordering = ['-joined_at']

    def __str__(self):
        return self.name


class Payment(models.Model):
    class Method(models.TextChoices):
        WAVE = 'wave', 'Wave'
        ORANGE = 'orange', 'Orange Money'
        CARD = 'card', 'Carte bancaire'

    class Status(models.TextChoices):
        PAID = 'paid', 'Encaissé'
        FAILED = 'failed', 'Échoué'
        REFUNDED = 'refunded', 'Remboursé'

    member = models.ForeignKey(Member, models.PROTECT, related_name='payments', verbose_name='abonné')
    amount = models.PositiveIntegerField('montant (FCFA)')
    coins = models.PositiveIntegerField('pièces')
    method = models.CharField('moyen', max_length=10, choices=Method.choices)
    status = models.CharField('statut', max_length=10, choices=Status.choices)
    created_at = models.DateTimeField('date', default=timezone.now)
    is_demo = models.BooleanField('donnée de démonstration', default=False)

    class Meta:
        verbose_name = 'paiement'
        ordering = ['-created_at']
