from io import StringIO

from django.contrib.auth.models import Group, User
from django.core.management import call_command
from django.test import TestCase

from .models import Member, Payment


class BusinessApiTests(TestCase):
    def setUp(self):
        call_command('setup_roles', stdout=StringIO())
        self.user = User.objects.create_user('membre', password='Ancien-secret-42', is_staff=True)
        self.client.force_login(self.user)

    def test_money_is_reserved_to_finance(self):
        self.user.groups.add(Group.objects.get(name='Éditeur'))
        self.assertNotIn('revenue', self.client.get('/api/admin/stats/').json())
        self.assertEqual(self.client.get('/api/admin/payments/').status_code, 403)
        self.user.groups.set([Group.objects.get(name='Finance')])
        member = Member.objects.create(name='A', email='a@example.com')
        Payment.objects.create(member=member, amount=500, coins=55, method='wave', status='paid')
        Payment.objects.create(member=member, amount=900, coins=90, method='card', status='failed')
        revenue = self.client.get('/api/admin/stats/?days=7').json()['revenue']
        self.assertEqual((revenue['total'], revenue['period'], revenue['failed'], len(revenue['daily'])),
                         (500, 500, 1, 7))
        self.assertEqual(self.client.get('/api/admin/members/').json()['items'][0]['spent'], 500)

    def test_password_change(self):
        send = lambda body: self.client.post('/api/admin/password/', body, 'application/json')
        self.assertEqual(send({'current': 'faux', 'new': 'Nouveau-secret-43'}).status_code, 400)
        self.assertEqual(send({'current': 'Ancien-secret-42', 'new': '123'}).status_code, 400)
        self.assertEqual(send({'current': 'Ancien-secret-42', 'new': 'Nouveau-secret-43'}).status_code, 200)
        self.user.refresh_from_db()
        self.assertTrue(self.user.check_password('Nouveau-secret-43'))
        self.assertEqual(self.client.get('/api/admin/profile/').status_code, 200)

    def test_demo_data_can_be_removed(self):
        call_command('seed_demo', stdout=StringIO())
        self.assertTrue(Payment.objects.exists())
        call_command('seed_demo', clear=True, stdout=StringIO())
        self.assertFalse(Member.objects.exists() or Payment.objects.exists())
