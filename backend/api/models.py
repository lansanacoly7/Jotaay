import uuid

from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models
from django.utils import timezone


def gen_user_id() -> str:
    return f"usr_{uuid.uuid4().hex[:12]}"


def gen_tx_id() -> str:
    return f"tx_{uuid.uuid4().hex[:12]}"


def gen_pay_id() -> str:
    return f"pay_{uuid.uuid4().hex[:12]}"


class UserManager(BaseUserManager):
    def create_user(self, email: str, password: str | None = None, **extra_fields):
        if not email:
            raise ValueError("L'adresse email est obligatoire.")
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email: str, password: str | None = None, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("full_name", "Admin Jotaay")
        return self.create_user(email, password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    QUALITY_CHOICES = [
        ("Auto (1080p)", "Auto (1080p)"),
        ("1080p HD", "1080p HD"),
        ("720p", "720p"),
        ("480p", "480p"),
    ]
    READER_THEME_CHOICES = [
        ("ivory", "Ivoire"),
        ("dark", "Nuit"),
        ("sepia", "Sépia"),
    ]
    READER_SPACING_CHOICES = [
        ("compact", "Compact"),
        ("normal", "Normal"),
        ("airy", "Aéré"),
    ]

    id = models.CharField(max_length=40, primary_key=True, default=gen_user_id, editable=False)
    email = models.EmailField(max_length=191, unique=True)
    full_name = models.CharField(max_length=150)
    phone = models.CharField(max_length=40, blank=True, null=True)
    city = models.CharField(max_length=100, blank=True, null=True, default="Dakar")
    avatar_url = models.URLField(max_length=500, blank=True, null=True)
    coins = models.PositiveIntegerField(default=20)

    # Préférences vidéo & liseuse
    default_quality = models.CharField(max_length=30, choices=QUALITY_CHOICES, default="Auto (1080p)")
    auto_play_next = models.BooleanField(default=True)
    reader_theme = models.CharField(max_length=20, choices=READER_THEME_CHOICES, default="ivory")
    reader_spacing = models.CharField(max_length=20, choices=READER_SPACING_CHOICES, default="normal")
    reader_size = models.PositiveSmallIntegerField(default=19)

    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    created_at = models.DateTimeField(default=timezone.now)

    objects = UserManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["full_name"]

    class Meta:
        db_table = "users"

    def __str__(self) -> str:
        return f"{self.full_name} <{self.email}>"

    @property
    def active_subscription(self):
        now = timezone.now()
        return (
            self.subscriptions.filter(status="active", expires_at__gt=now)
            .order_by("-expires_at")
            .first()
        )

    @property
    def has_pass(self) -> bool:
        return self.active_subscription is not None


PUBLISH_STATUS_CHOICES = [
    ("draft", "Brouillon"),
    ("scheduled", "Programmé"),
    ("published", "Publié"),
]


class Drama(models.Model):
    BADGE_CHOICES = [("Original", "Original"), ("Nouveau", "Nouveau")]

    id = models.CharField(max_length=120, primary_key=True)
    status = models.CharField(max_length=20, choices=PUBLISH_STATUS_CHOICES, default="published", db_index=True)
    title = models.CharField(max_length=200)
    subtitle = models.CharField(max_length=200)
    genre = models.CharField(max_length=120)
    category = models.CharField(max_length=80, db_index=True)
    country = models.CharField(max_length=100)
    age_rating = models.CharField(max_length=20, default="13+")
    seasons_count = models.PositiveSmallIntegerField(default=1)
    synopsis = models.TextField()
    year = models.PositiveSmallIntegerField(default=2025)
    rating = models.CharField(max_length=10, default="4,8")
    quality_badge = models.CharField(max_length=30, default="HD")
    cast = models.JSONField(default=list)
    director = models.CharField(max_length=150)
    image = models.CharField(max_length=500)
    banner = models.CharField(max_length=500)
    badge = models.CharField(max_length=30, choices=BADGE_CHOICES, blank=True, null=True)
    exclusive = models.BooleanField(default=False, db_index=True)
    trailer_duration = models.CharField(max_length=20, default="1:45")
    trailer_tagline = models.CharField(max_length=300, blank=True, default="")
    trailer_url = models.URLField(max_length=500, blank=True, null=True)
    companion_story_id = models.CharField(max_length=120, blank=True, null=True)
    display_order = models.PositiveIntegerField(default=0)

    class Meta:
        db_table = "dramas"
        ordering = ["display_order", "title"]

    def __str__(self) -> str:
        return self.title


class Episode(models.Model):
    id = models.CharField(max_length=120, primary_key=True)
    drama = models.ForeignKey(Drama, on_delete=models.CASCADE, related_name="episodes")
    status = models.CharField(max_length=20, choices=PUBLISH_STATUS_CHOICES, default="published", db_index=True)
    season_number = models.PositiveSmallIntegerField(default=1)
    number = models.PositiveSmallIntegerField()
    title = models.CharField(max_length=200)
    synopsis = models.TextField()
    duration = models.CharField(max_length=30)
    duration_minutes = models.PositiveSmallIntegerField()
    duration_seconds = models.PositiveIntegerField()
    free = models.BooleanField(default=False)
    price = models.PositiveIntegerField(default=0)
    image = models.CharField(max_length=500)
    preview_cue = models.CharField(max_length=400, blank=True, default="")
    stream_url = models.URLField(max_length=500, blank=True, null=True)

    class Meta:
        db_table = "episodes"
        ordering = ["season_number", "number"]
        unique_together = [("drama", "season_number", "number")]

    def __str__(self) -> str:
        return f"{self.drama_id} - S{self.season_number}E{self.number}: {self.title}"


class Story(models.Model):
    BADGE_CHOICES = [
        ("Original", "Original"),
        ("Nouveau", "Nouveau"),
        ("Feuilleton", "Feuilleton"),
    ]

    id = models.CharField(max_length=120, primary_key=True)
    status = models.CharField(max_length=20, choices=PUBLISH_STATUS_CHOICES, default="published", db_index=True)
    title = models.CharField(max_length=200)
    author = models.CharField(max_length=150)
    genre = models.CharField(max_length=120)
    category = models.CharField(max_length=80, db_index=True)
    total_chapters_label = models.PositiveIntegerField(default=10)
    synopsis = models.TextField()
    rating = models.CharField(max_length=10, default="4,8")
    reads = models.CharField(max_length=30, default="0")
    cover = models.CharField(max_length=500)
    banner = models.CharField(max_length=500)
    accent = models.CharField(max_length=20, default="#d4af37")
    badge = models.CharField(max_length=30, choices=BADGE_CHOICES, blank=True, null=True)
    exclusive = models.BooleanField(default=False)
    drama = models.ForeignKey(Drama, on_delete=models.SET_NULL, blank=True, null=True, related_name="stories")
    display_order = models.PositiveIntegerField(default=0)

    class Meta:
        db_table = "stories"
        ordering = ["display_order", "title"]

    def __str__(self) -> str:
        return self.title


class Chapter(models.Model):
    id = models.CharField(max_length=140, primary_key=True)
    story = models.ForeignKey(Story, on_delete=models.CASCADE, related_name="chapters")
    status = models.CharField(max_length=20, choices=PUBLISH_STATUS_CHOICES, default="published", db_index=True)
    number = models.PositiveIntegerField()
    title = models.CharField(max_length=200)
    free = models.BooleanField(default=False)
    price = models.PositiveIntegerField(default=0)
    minutes = models.PositiveSmallIntegerField(default=12)
    preview_line = models.TextField()
    content = models.JSONField(default=list)

    class Meta:
        db_table = "chapters"
        ordering = ["number"]
        unique_together = [("story", "number")]

    def __str__(self) -> str:
        return f"{self.story_id} - Ch.{self.number}: {self.title}"


class CoinPack(models.Model):
    id = models.CharField(max_length=80, primary_key=True)
    coins = models.PositiveIntegerField()
    bonus = models.CharField(max_length=80, blank=True, null=True)
    price = models.PositiveIntegerField(help_text="Prix en FCFA")
    label = models.CharField(max_length=100)
    popular = models.BooleanField(default=False)
    display_order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        db_table = "coin_packs"
        ordering = ["display_order", "price"]

    def __str__(self) -> str:
        return f"{self.label} ({self.coins} crédits - {self.price} FCFA)"


class SubscriptionPlan(models.Model):
    id = models.CharField(max_length=40, primary_key=True)
    name = models.CharField(max_length=100)
    price = models.PositiveIntegerField(help_text="Prix en FCFA")
    period = models.CharField(max_length=30)
    duration_days = models.PositiveIntegerField(default=30)
    bonus_coins = models.PositiveIntegerField(default=0)
    badge = models.CharField(max_length=50, blank=True, null=True)
    savings = models.CharField(max_length=30, blank=True, null=True)
    perks = models.JSONField(default=list)
    display_order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        db_table = "subscription_plans"
        ordering = ["display_order", "price"]

    def __str__(self) -> str:
        return f"{self.name} ({self.price} FCFA / {self.period})"


class UserSubscription(models.Model):
    STATUS_CHOICES = [
        ("active", "Actif"),
        ("expired", "Expiré"),
        ("cancelled", "Annulé"),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="subscriptions")
    plan = models.ForeignKey(SubscriptionPlan, on_delete=models.PROTECT)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="active")
    started_at = models.DateTimeField(default=timezone.now)
    expires_at = models.DateTimeField()

    class Meta:
        db_table = "user_subscriptions"


class SavedDrama(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="saved_dramas")
    drama = models.ForeignKey(Drama, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "saved_dramas"
        unique_together = [("user", "drama")]


class SavedStory(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="saved_stories")
    story = models.ForeignKey(Story, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "saved_stories"
        unique_together = [("user", "story")]


class UnlockedContent(models.Model):
    KIND_CHOICES = [("episode", "Épisode"), ("chapter", "Chapitre")]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="unlocked_items")
    kind = models.CharField(max_length=20, choices=KIND_CHOICES)
    target_id = models.CharField(max_length=140)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "unlocked_contents"
        unique_together = [("user", "kind", "target_id")]


class WatchProgress(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="watch_progresses")
    drama = models.ForeignKey(Drama, on_delete=models.CASCADE)
    episode = models.ForeignKey(Episode, on_delete=models.CASCADE)
    percent = models.FloatField(default=0)
    seconds = models.FloatField(default=0)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "watch_progresses"
        unique_together = [("user", "episode")]
        ordering = ["-updated_at"]


class ReadProgress(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="read_progresses")
    story = models.ForeignKey(Story, on_delete=models.CASCADE)
    chapter = models.ForeignKey(Chapter, on_delete=models.CASCADE)
    percent = models.FloatField(default=0)
    bookmarked = models.BooleanField(default=False)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "read_progresses"
        unique_together = [("user", "story")]
        ordering = ["-updated_at"]


class Transaction(models.Model):
    KIND_CHOICES = [
        ("credit", "Crédit"),
        ("debit", "Débit"),
        ("subscription", "Abonnement"),
    ]
    PROVIDER_CHOICES = [
        ("wave", "Wave"),
        ("orange", "Orange Money"),
        ("wallet", "Portefeuille"),
    ]

    id = models.CharField(max_length=40, primary_key=True, default=gen_tx_id, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="transactions")
    title = models.CharField(max_length=200)
    detail = models.CharField(max_length=300)
    amount_label = models.CharField(max_length=60)
    kind = models.CharField(max_length=20, choices=KIND_CHOICES)
    provider = models.CharField(max_length=20, choices=PROVIDER_CHOICES, blank=True, null=True)
    created_at = models.DateTimeField(default=timezone.now)

    class Meta:
        db_table = "transactions"
        ordering = ["-created_at"]


class Payment(models.Model):
    KIND_CHOICES = [("pack", "Pack de crédits"), ("subscription", "Abonnement")]
    PROVIDER_CHOICES = [("wave", "Wave"), ("orange", "Orange Money")]
    STATUS_CHOICES = [("pending", "En attente"), ("succeeded", "Confirmé"), ("failed", "Échoué")]

    id = models.CharField(max_length=40, primary_key=True, default=gen_pay_id, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="payments")
    idempotency_key = models.CharField(max_length=128, blank=True, null=True)
    kind = models.CharField(max_length=20, choices=KIND_CHOICES)
    item_id = models.CharField(max_length=80)
    provider = models.CharField(max_length=20, choices=PROVIDER_CHOICES)
    phone = models.CharField(max_length=40)
    amount = models.PositiveIntegerField()
    currency = models.CharField(max_length=10, default="XOF")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="pending")
    redirect_url = models.URLField(max_length=500, blank=True, null=True)
    transaction = models.ForeignKey(Transaction, on_delete=models.SET_NULL, blank=True, null=True)
    created_at = models.DateTimeField(default=timezone.now)

    class Meta:
        db_table = "payments"
        ordering = ["-created_at"]
        constraints = [
            models.UniqueConstraint(
                fields=["user", "idempotency_key"],
                name="uniq_payment_user_idempotency_key",
            )
        ]
