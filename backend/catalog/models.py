from django.core.exceptions import ValidationError
from django.core.validators import FileExtensionValidator, MaxValueValidator, MinValueValidator
from django.db import models
from django.utils import timezone


class Category(models.Model):
    class Kind(models.TextChoices):
        SERIES = 'series', 'Séries'
        BOOK = 'book', 'Livres'

    name = models.CharField('nom', max_length=60)
    kind = models.CharField('type', max_length=10, choices=Kind.choices)
    position = models.PositiveSmallIntegerField('ordre', default=0)

    class Meta:
        verbose_name = 'catégorie'
        ordering = ['kind', 'position', 'name']
        constraints = [models.UniqueConstraint(fields=['name', 'kind'], name='unique_category_per_kind')]

    def __str__(self):
        return f'{self.name} ({self.get_kind_display()})'


class Badge(models.Model):
    name = models.CharField('nom', max_length=30, unique=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return self.name


class Publishable(models.Model):
    class Status(models.TextChoices):
        DRAFT = 'draft', 'Brouillon'
        SCHEDULED = 'scheduled', 'Programmé'
        PUBLISHED = 'published', 'Publié'

    status = models.CharField('statut', max_length=10, choices=Status.choices, default=Status.DRAFT)
    publish_at = models.DateTimeField('date de mise en ligne', null=True, blank=True,
                                      help_text='Obligatoire pour un contenu programmé.')
    created_at = models.DateTimeField('créé le', auto_now_add=True)
    updated_at = models.DateTimeField('modifié le', auto_now=True)

    class Meta:
        abstract = True

    def clean(self):
        super().clean()
        if self.status == self.Status.SCHEDULED and not self.publish_at:
            raise ValidationError({'publish_at': 'Indiquez la date de mise en ligne.'})

    @property
    def is_online(self):
        """Un contenu programmé passe en ligne à sa date, sans tâche planifiée."""
        if self.status == self.Status.PUBLISHED:
            return True
        return (self.status == self.Status.SCHEDULED
                and self.publish_at is not None and self.publish_at <= timezone.now())


class Work(Publishable):
    """Champs communs aux séries et aux livres."""
    code = models.SlugField('identifiant', max_length=80, unique=True,
                            help_text='Utilisé dans l’adresse de la page. À ne plus changer après publication.')
    title = models.CharField('titre', max_length=160)
    genre = models.CharField('genre affiché', max_length=80)
    synopsis = models.TextField()
    badge = models.ForeignKey(Badge, models.SET_NULL, null=True, blank=True)
    exclusive = models.BooleanField('exclusivité JOTAAY', default=False)
    banner = models.ImageField('bannière', upload_to='banners/', blank=True)
    banner_url = models.URLField('bannière (lien externe)', max_length=500, blank=True)

    class Meta:
        abstract = True
        ordering = ['title']

    def __str__(self):
        return self.title


class Series(Work):
    category = models.ForeignKey(Category, models.PROTECT, verbose_name='catégorie',
                                 limit_choices_to={'kind': Category.Kind.SERIES})
    year = models.PositiveSmallIntegerField('année', validators=[MinValueValidator(1900), MaxValueValidator(2100)])
    poster = models.ImageField('affiche', upload_to='posters/', blank=True)
    poster_url = models.URLField('affiche (lien externe)', max_length=500, blank=True)

    class Meta(Work.Meta):
        verbose_name = 'série'


class Book(Work):
    category = models.ForeignKey(Category, models.PROTECT, verbose_name='catégorie',
                                 limit_choices_to={'kind': Category.Kind.BOOK})
    author = models.CharField('auteur', max_length=120)
    cover = models.ImageField('couverture', upload_to='covers/', blank=True)
    cover_url = models.URLField('couverture (lien externe)', max_length=500, blank=True)
    color = models.CharField('couleur de couverture', max_length=7, default='#7a5a2e')
    series = models.ForeignKey(Series, models.SET_NULL, null=True, blank=True,
                               related_name='books', verbose_name='série liée')

    class Meta(Work.Meta):
        verbose_name = 'livre'


class Part(Publishable):
    """Champs communs aux épisodes et aux chapitres."""
    number = models.PositiveSmallIntegerField('numéro', validators=[MinValueValidator(1)])
    title = models.CharField('titre', max_length=160)
    is_free = models.BooleanField('gratuit', default=False)
    price = models.PositiveIntegerField('prix (pièces)', default=0)

    class Meta:
        abstract = True
        ordering = ['number']

    def __str__(self):
        return f'{self.number}. {self.title}'

    def clean(self):
        super().clean()
        if self.is_free and self.price:
            raise ValidationError({'price': 'Un contenu gratuit doit avoir un prix de 0.'})
        if not self.is_free and not self.price:
            raise ValidationError({'price': 'Indiquez un prix, ou cochez « gratuit ».'})


class Episode(Part):
    series = models.ForeignKey(Series, models.CASCADE, related_name='episodes', verbose_name='série')
    duration = models.PositiveIntegerField('durée (secondes)', default=0)
    video = models.FileField('vidéo', upload_to='videos/', blank=True,
                             validators=[FileExtensionValidator(['mp4', 'mov', 'webm'])])
    thumbnail = models.ImageField('vignette', upload_to='thumbnails/', blank=True)
    thumbnail_url = models.URLField('vignette (lien externe)', max_length=500, blank=True)

    class Meta(Part.Meta):
        verbose_name = 'épisode'
        constraints = [models.UniqueConstraint(fields=['series', 'number'], name='unique_episode_number')]


class Chapter(Part):
    book = models.ForeignKey(Book, models.CASCADE, related_name='chapters', verbose_name='livre')
    minutes = models.PositiveSmallIntegerField('minutes de lecture', default=1)
    content = models.TextField('texte', help_text='Séparez les paragraphes par une ligne vide.')

    class Meta(Part.Meta):
        verbose_name = 'chapitre'
        constraints = [models.UniqueConstraint(fields=['book', 'number'], name='unique_chapter_number')]
