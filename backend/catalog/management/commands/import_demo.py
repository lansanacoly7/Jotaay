"""Importe le contenu de démonstration du site (src/data.ts). Nécessite Node 23.6 ou plus récent."""
import json
import subprocess

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from catalog.models import Badge, Book, Category, Chapter, Episode, Series

SCRIPT = ("const d = await import('./src/data.ts');"
          "process.stdout.write(JSON.stringify({series: d.series, books: d.books,"
          "categories: d.categories, bookCategories: d.bookCategories}))")


def seconds(clock):
    minutes, secs = clock.split(':')
    return int(minutes) * 60 + int(secs)


def photo(photo_id):
    return f'https://images.unsplash.com/{photo_id}?auto=format&fit=crop&w=900&q=85'


class Command(BaseCommand):
    help = 'Importe les séries et livres de démonstration. N’écrase jamais un contenu existant.'

    def handle(self, *args, **options):
        try:
            result = subprocess.run(['node', '--input-type=module', '-e', SCRIPT], cwd=settings.BASE_DIR.parent,
                                    capture_output=True, check=True, encoding='utf-8')
        except FileNotFoundError:
            raise CommandError('Node.js est introuvable.')
        except subprocess.CalledProcessError as error:
            raise CommandError(f'Lecture de src/data.ts impossible :\n{error.stderr}')
        self.load(json.loads(result.stdout))
        self.stdout.write(f'{Series.objects.count()} séries, {Episode.objects.count()} épisodes, '
                          f'{Book.objects.count()} livres, {Chapter.objects.count()} chapitres en base.')

    @transaction.atomic
    def load(self, data):
        for kind, names in (('series', data['categories']), ('book', data['bookCategories'])):
            for position, name in enumerate(n for n in names if n != 'Tout'):
                Category.objects.get_or_create(name=name, kind=kind, defaults={'position': position})

        def common(item, kind):
            badge = Badge.objects.get_or_create(name=item['badge'])[0] if item.get('badge') else None
            return {
                'title': item['title'], 'genre': item['genre'], 'synopsis': item['synopsis'],
                'category': Category.objects.get(name=item['category'], kind=kind),
                'badge': badge, 'exclusive': item.get('exclusive', False), 'status': 'published',
            }

        for item in data['series']:
            series, created = Series.objects.get_or_create(code=item['id'], defaults={
                **common(item, 'series'), 'year': item['year'],
                'poster_url': item['image'], 'banner_url': item['banner'],
            })
            if created:
                Episode.objects.bulk_create([Episode(
                    series=series, number=e['number'], title=e['title'], duration=seconds(e['duration']),
                    is_free=e['free'], price=0 if e['free'] else e['price'],
                    thumbnail_url=e['image'], status='published',
                ) for e in item['episodes']])

        for item in data['books']:
            book, created = Book.objects.get_or_create(code=item['id'], defaults={
                **common(item, 'book'), 'author': item['author'], 'color': item['color'],
                'cover_url': photo(item['cover']), 'banner_url': photo(item['banner']),
                'series': Series.objects.filter(code=item.get('seriesId')).first(),
            })
            if created:
                Chapter.objects.bulk_create([Chapter(
                    book=book, number=c['number'], title=c['title'], minutes=c['minutes'],
                    is_free=c['free'], price=c['price'], content='\n\n'.join(c['content']), status='published',
                ) for c in item['chapters']])
