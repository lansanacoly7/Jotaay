"""API publique en lecture seule. Elle n'expose que le contenu en ligne, jamais le contenu payant."""
import re

from django.db.models import Q
from django.http import JsonResponse
from django.utils import timezone
from django.views.decorators.http import require_GET

from .models import Book, Category, Series


def online(queryset):
    """Même règle que Publishable.is_online, appliquée en base."""
    return queryset.filter(Q(status='published') | Q(status='scheduled', publish_at__lte=timezone.now()))


def image(upload, url):
    return upload.url if upload else url


def common(work):
    return {
        'id': work.code, 'title': work.title, 'genre': work.genre, 'category': work.category.name,
        'synopsis': work.synopsis, 'badge': work.badge.name.upper() if work.badge else None,
        'exclusive': work.exclusive,
    }


def episode_data(episode, poster):
    return {
        'id': f'ep-{episode.pk}', 'number': episode.number, 'title': episode.title,
        'duration': f'{episode.duration // 60}:{episode.duration % 60:02d}',
        'free': episode.is_free, 'price': episode.price,
        'image': image(episode.thumbnail, episode.thumbnail_url) or poster,
        'video': episode.video.url if episode.is_free and episode.video else None,
    }


def chapter_data(chapter):
    paragraphs = [p.strip() for p in re.split(r'\r?\n\s*\n', chapter.content) if p.strip()]
    return {
        'id': f'ch-{chapter.pk}', 'number': chapter.number, 'title': chapter.title,
        'free': chapter.is_free, 'price': chapter.price, 'minutes': chapter.minutes,
        'content': paragraphs if chapter.is_free else [],
    }


@require_GET
def catalog(request):
    series_list = []
    for series in online(Series.objects.select_related('category', 'badge')).order_by('pk'):
        poster = image(series.poster, series.poster_url)
        episodes = [episode_data(e, poster) for e in online(series.episodes.all())]
        if episodes:
            series_list.append({**common(series), 'year': series.year, 'image': poster,
                                'banner': image(series.banner, series.banner_url) or poster, 'episodes': episodes})

    visible_series = {item['id'] for item in series_list}
    books = []
    for book in online(Book.objects.select_related('category', 'badge', 'series')).order_by('pk'):
        chapters = [chapter_data(c) for c in online(book.chapters.all())]
        if chapters:
            cover = image(book.cover, book.cover_url)
            linked = book.series.code if book.series else None
            books.append({**common(book), 'author': book.author, 'color': book.color, 'cover': cover,
                          'banner': image(book.banner, book.banner_url) or cover,
                          'seriesId': linked if linked in visible_series else None, 'chapters': chapters})

    def names(kind, items):
        used = {item['category'] for item in items}
        return [c.name for c in Category.objects.filter(kind=kind) if c.name in used]

    return JsonResponse({'series': series_list, 'books': books,
                         'categories': names('series', series_list), 'bookCategories': names('book', books)})
