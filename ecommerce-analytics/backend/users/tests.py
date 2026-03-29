from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APIClient
from .models import User


class UserAuthTests(TestCase):

    def setUp(self):
        self.client = APIClient()
        self.admin = User.objects.create_superuser(
            username='admin', email='admin@test.com', password='admin1234', role='admin'
        )

    def test_register(self):
        resp = self.client.post(reverse('register'), {
            'email': 'new@test.com', 'username': 'newuser', 'password': 'pass1234!'
        }, format='json')
        self.assertEqual(resp.status_code, 201)
        self.assertTrue(User.objects.filter(email='new@test.com').exists())

    def test_login_returns_jwt(self):
        resp = self.client.post(reverse('token_obtain_pair'), {
            'email': 'admin@test.com', 'password': 'admin1234'
        }, format='json')
        self.assertEqual(resp.status_code, 200)
        self.assertIn('access', resp.data)
        self.assertIn('refresh', resp.data)

    def test_login_wrong_password(self):
        resp = self.client.post(reverse('token_obtain_pair'), {
            'email': 'admin@test.com', 'password': 'wrongpass'
        }, format='json')
        self.assertEqual(resp.status_code, 401)

    def test_me_authenticated(self):
        self.client.force_authenticate(user=self.admin)
        resp = self.client.get(reverse('me'))
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.data['email'], 'admin@test.com')
        self.assertEqual(resp.data['role'], 'admin')

    def test_me_unauthenticated(self):
        resp = self.client.get(reverse('me'))
        self.assertEqual(resp.status_code, 401)
