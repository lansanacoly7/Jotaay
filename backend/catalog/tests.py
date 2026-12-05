from datetime import timedelta
from io import StringIO

from django.contrib.admin.models import LogEntry
from django.contrib.auth.models import Group, User
from django.core.cache import cache
from django.core.exceptions import ValidationError
from django.core.management import call_command
from django.test import Client, TestCase
from django.urls import reverse
from django.utils import timezone

from .models import Book, Category, Chapter, Episode, Series


class BackOfficeTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command('setup_roles', verbosity=0, stdout=StringIO())
        category = Category.objects.create(name='Drame', kind='series')
        cls.series = Series.objects.create(code='test', title='Test', genre='Drame', synopsis='x',
                                           year=2026, category=category)

    def member(self, role):
        user = User.objects.create_user(role, password='x', is_staff=True)
        user.groups.add(Group.objects.get(name=role))
        self.client.force_login(user)
        return user

    def test_price_rules(self):
        for is_free, price in ((True, 10), (False, 0)):
            episode = Episode(series=self.series, number=1, title='a', is_free=is_free, price=price)
            with self.assertRaises(ValidationError):
                episode.full_clean()

    def test_scheduling(self):
        self.series.status = 'scheduled'
        with self.assertRaises(ValidationError):
            self.series.full_clean()
        self.series.publish_at = timezone.now() + timedelta(days=1)
        self.assertFalse(self.series.is_online)
        self.series.publish_at = timezone.now() - timedelta(minutes=1)
        self.assertTrue(self.series.is_online)

    def test_editor_can_publish_and_is_logged(self):
        user = self.member('Éditeur')
        self.client.post(reverse('admin:catalog_series_changelist'),
                         {'action': 'publish', '_selected_action': [self.series.pk]})
        self.series.refresh_from_db()
        self.assertTrue(self.series.is_online)
        self.assertTrue(LogEntry.objects.filter(user=user).exists())
        self.assertEqual(self.client.get(reverse('admin:admin_logentry_changelist')).status_code, 403)

    def test_support_is_read_only(self):
        self.member('Support')
        self.assertEqual(self.client.get(reverse('admin:catalog_series_changelist')).status_code, 200)
        self.assertEqual(self.client.get(reverse('admin:catalog_series_add')).status_code, 403)
        self.client.post(reverse('admin:catalog_series_changelist'),
                         {'action': 'publish', '_selected_action': [self.series.pk]})
        self.series.refresh_from_db()
        self.assertEqual(self.series.status, 'draft')

    def test_every_admin_page_renders(self):
        self.client.force_login(User.objects.create_superuser('boss', password='x'))
        for model in ('category', 'badge', 'series', 'book', 'episode', 'chapter'):
            for view in ('changelist', 'add'):
                with self.subTest(model=model, view=view):
                    self.assertEqual(self.client.get(reverse(f'admin:catalog_{model}_{view}')).status_code, 200)
        self.assertEqual(self.client.get(reverse('admin:admin_logentry_changelist')).status_code, 200)


class CatalogApiTests(TestCase):
    def test_only_online_and_free_content_is_exposed(self):
        drama = Category.objects.create(name='Drame', kind='series')
        novel = Category.objects.create(name='Drame', kind='book')
        fields = {'genre': 'g', 'synopsis': 's'}
        series = Series.objects.create(code='on', title='On', year=2026, category=drama,
                                       status='published', **fields)
        Series.objects.create(code='draft', title='Draft', year=2026, category=drama, **fields)
        later = timezone.now() + timedelta(days=1)
        Episode.objects.create(series=series, number=1, title='libre', is_free=True,
                               status='published', video='videos/a.mp4')
        Episode.objects.create(series=series, number=2, title='payant', price=10,
                               status='published', video='videos/secret.mp4')
        Episode.objects.create(series=series, number=3, title='futur', price=10,
                               status='scheduled', publish_at=later)
        book = Book.objects.create(code='b', title='B', author='a', category=novel,
                                   status='published', **fields)
        Chapter.objects.create(book=book, number=1, title='1', is_free=True, status='published',
                               content='un\r\n\r\ndeux')
        Chapter.objects.create(book=book, number=2, title='2', price=10, status='published',
                               content='TEXTE PAYANT')

        response = self.client.get('/api/catalog/')
        data = response.json()
        self.assertEqual([s['id'] for s in data['series']], ['on'])
        self.assertEqual([e['title'] for e in data['series'][0]['episodes']], ['libre', 'payant'])
        self.assertNotContains(response, 'secret.mp4')
        self.assertNotContains(response, 'TEXTE PAYANT')
        self.assertEqual(data['books'][0]['chapters'][0]['content'], ['un', 'deux'])
        self.assertEqual(self.client.post('/api/catalog/').status_code, 405)


class SiteAdminApiTests(TestCase):
    def setUp(self):
        cache.clear()
        call_command('setup_roles', stdout=StringIO())

    def member(self, role):
        user = User.objects.create_user('membre', password='secret-123', is_staff=True)
        user.groups.add(Group.objects.get(name=role))
        self.client.force_login(user)

    def test_anonymous_and_read_only_cannot_write(self):
        self.assertEqual(self.client.get('/api/admin/series/').status_code, 403)
        self.member('Support')
        self.assertEqual(self.client.get('/api/admin/series/').status_code, 200)
        self.assertEqual(self.client.post('/api/admin/badges/', {'name': 'X'}).status_code, 403)

    def test_editor_creates_validates_and_deletes(self):
        self.member('Éditeur')
        category = self.client.post('/api/admin/categories/',
                                    {'name': 'Drame', 'kind': 'series', 'position': 0}).json()
        response = self.client.post('/api/admin/series/', {
            'code': 'neuve', 'title': 'Neuve', 'genre': 'g', 'synopsis': 's', 'year': 2026,
            'category': category['id'], 'status': 'published', 'exclusive': 'false'})
        self.assertEqual(response.status_code, 201, response.content)
        episode = {'series': response.json()['id'], 'number': 1, 'title': 'a', 'duration': 60,
                   'status': 'published', 'is_free': 'false', 'price': 0}
        self.assertIn('price', self.client.post('/api/admin/episodes/', episode).json()['fields'])
        self.assertEqual(self.client.post('/api/admin/episodes/', {**episode, 'price': 10}).status_code, 201)
        self.assertEqual(self.client.delete(f'/api/admin/categories/{category["id"]}/').status_code, 409)
        self.assertEqual(self.client.delete(f'/api/admin/series/{response.json()["id"]}/').status_code, 200)
        self.assertEqual(LogEntry.objects.count(), 4)

    def test_login_requires_csrf_staff_and_is_throttled(self):
        User.objects.create_user('lecteur', password='secret-123')
        body = {'username': 'lecteur', 'password': 'secret-123'}
        strict = Client(enforce_csrf_checks=True)
        self.assertEqual(strict.post('/api/admin/login/', body, 'application/json').status_code, 403)
        for _ in range(5):
            self.assertEqual(self.client.post('/api/admin/login/', body, 'application/json').status_code, 401)
        self.assertEqual(self.client.post('/api/admin/login/', body, 'application/json').status_code, 429)
