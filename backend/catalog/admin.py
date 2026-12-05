from django.contrib import admin
from django.contrib.admin.models import LogEntry
from django.db.models import Count
from django.utils import timezone

from .models import Badge, Book, Category, Chapter, Episode, Series


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'kind', 'position']
    list_editable = ['position']
    list_filter = ['kind']
    search_fields = ['name']


@admin.register(Badge)
class BadgeAdmin(admin.ModelAdmin):
    search_fields = ['name']


class PublishActions(admin.ModelAdmin):
    actions = ['publish', 'unpublish']

    @admin.action(description='Publier maintenant', permissions=['change'])
    def publish(self, request, queryset):
        self._set_status(request, queryset, 'published')

    @admin.action(description='Repasser en brouillon', permissions=['change'])
    def unpublish(self, request, queryset):
        self._set_status(request, queryset, 'draft')

    def _set_status(self, request, queryset, status):
        # Un par un, pour que chaque changement figure dans le journal des actions.
        items = list(queryset)
        for item in items:
            item.status = status
            item.publish_at = timezone.now() if status == 'published' else None
            item.save(update_fields=['status', 'publish_at', 'updated_at'])
            self.log_change(request, item, f'Statut : {item.get_status_display()}')
        self.message_user(request, f'{len(items)} contenu(s) mis à jour.')


class EpisodeInline(admin.TabularInline):
    model = Episode
    extra = 0
    fields = ['number', 'title', 'duration', 'is_free', 'price', 'status', 'publish_at', 'video']
    show_change_link = True


class ChapterInline(admin.StackedInline):
    model = Chapter
    extra = 0
    fields = [('number', 'title'), ('is_free', 'price', 'minutes'), ('status', 'publish_at'), 'content']
    classes = ['collapse']
    show_change_link = True


class WorkAdmin(PublishActions):
    list_filter = ['status', 'category', 'badge', 'exclusive']
    search_fields = ['title', 'genre', 'synopsis', 'code']
    prepopulated_fields = {'code': ['title']}
    list_select_related = ['category', 'badge']
    save_on_top = True


@admin.register(Series)
class SeriesAdmin(WorkAdmin):
    list_display = ['title', 'category', 'status', 'badge', 'exclusive', 'episode_count']
    inlines = [EpisodeInline]

    def get_queryset(self, request):
        return super().get_queryset(request).annotate(total=Count('episodes'))

    @admin.display(description='épisodes', ordering='total')
    def episode_count(self, obj):
        return obj.total


@admin.register(Book)
class BookAdmin(WorkAdmin):
    list_display = ['title', 'author', 'category', 'status', 'badge', 'chapter_count']
    search_fields = WorkAdmin.search_fields + ['author']
    autocomplete_fields = ['series']
    inlines = [ChapterInline]

    def get_queryset(self, request):
        return super().get_queryset(request).annotate(total=Count('chapters'))

    @admin.display(description='chapitres', ordering='total')
    def chapter_count(self, obj):
        return obj.total


@admin.register(Episode)
class EpisodeAdmin(PublishActions):
    list_display = ['title', 'series', 'number', 'status', 'is_free', 'price', 'has_video']
    list_filter = ['status', 'is_free', 'series']
    search_fields = ['title', 'series__title']
    autocomplete_fields = ['series']
    list_select_related = ['series']
    ordering = ['series__title', 'number']

    @admin.display(description='vidéo', boolean=True)
    def has_video(self, obj):
        return bool(obj.video)


@admin.register(Chapter)
class ChapterAdmin(PublishActions):
    list_display = ['title', 'book', 'number', 'status', 'is_free', 'price']
    list_filter = ['status', 'is_free', 'book']
    search_fields = ['title', 'book__title', 'content']
    autocomplete_fields = ['book']
    list_select_related = ['book']
    ordering = ['book__title', 'number']


@admin.register(LogEntry)
class LogEntryAdmin(admin.ModelAdmin):
    """Journal des actions : lecture seule, réservé aux super admins."""
    list_display = ['action_time', 'user', 'content_type', 'object_repr', 'action', 'get_change_message']
    list_filter = ['action_flag', 'user', 'content_type']
    search_fields = ['object_repr', 'user__username']
    list_select_related = ['user', 'content_type']

    @admin.display(description='action')
    def action(self, obj):
        return {1: 'Ajout', 2: 'Modification', 3: 'Suppression'}.get(obj.action_flag)

    @admin.display(description='détail')
    def get_change_message(self, obj):
        return obj.get_change_message()

    def has_module_permission(self, request):
        return request.user.is_active and request.user.is_superuser

    def has_view_permission(self, request, obj=None):
        return self.has_module_permission(request)

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False
