from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from rest_framework.test import APITestCase

from .models import Drama, User


class AdminApiTests(APITestCase):
    def setUp(self):
        self.staff = User.objects.create_user("equipe@jotaay.sn", "Secret-2026", full_name="Équipe", is_staff=True)
        self.reader = User.objects.create_user("lecteur@jotaay.sn", "Secret-2026", full_name="Lecteur")

    def login(self, email="equipe@jotaay.sn"):
        r = self.client.post("/api/v1/admin/login", {"email": email, "password": "Secret-2026"}, format="json")
        if r.status_code == 200:
            self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {r.data['accessToken']}")
        return r

    def test_login_rules(self):
        self.assertEqual(self.login().status_code, 200)
        self.client.credentials()
        self.assertEqual(self.login("lecteur@jotaay.sn").status_code, 403)
        r = self.client.post("/api/v1/admin/login", {"email": "equipe@jotaay.sn", "password": "x"}, format="json")
        self.assertEqual(r.status_code, 401)

    def test_anonymous_and_reader_are_refused(self):
        self.assertEqual(self.client.get("/api/v1/admin/dramas").status_code, 401)
        reader = self.client.post("/api/v1/auth/login", {"email": "lecteur@jotaay.sn", "password": "Secret-2026"}, format="json")
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {reader.data['accessToken']}")
        self.assertEqual(self.client.get("/api/v1/admin/dramas").status_code, 403)

    def test_full_crud_and_site_visibility(self):
        self.login()
        drama = {"id": "test-serie", "title": "Test", "subtitle": "Sous-titre", "genre": "Drame", "category": "Drame", "country": "Sénégal",
                 "synopsis": "Résumé", "director": "Réal", "image": "/media/a.jpg", "banner": "/media/b.jpg", "cast": ["A", "B"]}
        r = self.client.post("/api/v1/admin/dramas", drama, format="json")
        self.assertEqual(r.status_code, 201, r.data)
        ep = {"id": "test-serie-s1e1", "drama": "test-serie", "number": 1, "title": "Pilote", "synopsis": "x", "duration_seconds": 754,
              "free": False, "price": 10, "image": "/media/a.jpg", "stream_url": "/media/videos/x.mp4"}
        r = self.client.post("/api/v1/admin/episodes", ep, format="json")
        self.assertEqual(r.status_code, 201, r.data)
        self.assertEqual((r.data["duration"], r.data["duration_minutes"]), ("12:34", 13))
        # un épisode payant sans prix est refusé
        bad = self.client.post("/api/v1/admin/episodes", {**ep, "id": "x2", "number": 2, "price": 0}, format="json")
        self.assertEqual(bad.status_code, 400)
        self.assertEqual(len(self.client.get("/api/v1/admin/episodes?drama=test-serie").data["items"]), 1)
        r = self.client.patch("/api/v1/admin/dramas/test-serie", {"title": "Nouveau titre", "id": "autre"}, format="json")
        self.assertEqual((r.status_code, r.data["title"], r.data["id"]), (200, "Nouveau titre", "test-serie"))
        # visible sur le site public
        site = self.client.get("/api/v1/dramas/test-serie")
        self.assertEqual(site.status_code, 200)
        self.assertEqual(self.client.delete("/api/v1/admin/dramas/test-serie").status_code, 204)
        self.assertFalse(Drama.objects.filter(pk="test-serie").exists())
        self.assertEqual(self.client.get("/api/v1/admin/episodes/test-serie-s1e1").status_code, 404)

    def test_story_and_chapter_crud(self):
        self.login()
        story = {"id": "livre", "title": "Livre", "author": "A", "genre": "Roman", "category": "Roman", "synopsis": "s", "cover": "/c.jpg", "banner": "/b.jpg"}
        self.assertEqual(self.client.post("/api/v1/admin/stories", story, format="json").status_code, 201)
        ch = {"id": "livre-1", "story": "livre", "number": 1, "title": "Un", "free": True, "preview_line": "Il était", "content": ["Il était une fois.", "Fin."]}
        r = self.client.post("/api/v1/admin/chapters", ch, format="json")
        self.assertEqual(r.status_code, 201, r.data)
        self.assertEqual(self.client.patch("/api/v1/admin/chapters/livre-1", {"free": False, "price": 5}, format="json").data["price"], 5)
        self.assertEqual(self.client.delete("/api/v1/admin/stories/livre").status_code, 204)

    def test_upload(self):
        self.login()
        with override_settings(MEDIA_ROOT=__import__("tempfile").mkdtemp()):
            ok = self.client.post("/api/v1/admin/upload", {"kind": "image", "file": SimpleUploadedFile("a.png", b"x")}, format="multipart")
            self.assertEqual(ok.status_code, 201)
            self.assertTrue(ok.data["url"].startswith("/media/images/"))
            bad = self.client.post("/api/v1/admin/upload", {"kind": "image", "file": SimpleUploadedFile("a.exe", b"x")}, format="multipart")
            self.assertEqual(bad.status_code, 400)
