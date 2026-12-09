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


class PublicationAndAccessTests(APITestCase):
    """Ce que l'administration publie ou cache est bien ce que le site affiche."""

    def setUp(self):
        self.staff = User.objects.create_user("equipe@jotaay.sn", "Secret-2026", full_name="Équipe", is_staff=True)
        token = self.client.post("/api/v1/admin/login", {"email": "equipe@jotaay.sn", "password": "Secret-2026"}, format="json").data["accessToken"]
        self.admin = {"HTTP_AUTHORIZATION": f"Bearer {token}"}
        base = {"subtitle": "s", "genre": "g", "category": "Drame", "country": "SN", "synopsis": "x", "director": "d", "image": "/a.png", "banner": "/b.png"}
        self.client.post("/api/v1/admin/dramas", {**base, "id": "visible", "title": "Visible", "is_published": True}, format="json", **self.admin)
        self.client.post("/api/v1/admin/dramas", {**base, "id": "cache", "title": "Brouillon", "is_published": False}, format="json", **self.admin)
        ep = {"drama": "visible", "title": "E", "synopsis": "x", "duration_seconds": 60, "image": "/a.png", "stream_url": "/media/videos/v.mp4"}
        for suffix, number, extra in [("libre", 1, {"free": True}), ("payant", 2, {"free": False, "price": 10}), ("brouillon", 3, {"free": True, "is_published": False})]:
            r = self.client.post("/api/v1/admin/episodes", {**ep, "id": f"visible-{suffix}", "number": number, **extra}, format="json", **self.admin)
            self.assertEqual(r.status_code, 201, r.data)

    def ids(self, path, key="items"):
        return [x["id"] for x in self.client.get(path).data[key]]

    def test_drafts_are_hidden_everywhere(self):
        self.assertEqual(self.ids("/api/v1/dramas"), ["visible"])
        self.assertEqual(self.client.get("/api/v1/dramas/cache").status_code, 404)
        self.assertEqual(self.client.get("/api/v1/search?q=Brouillon").data["dramas"], [])
        home = self.client.get("/api/v1/home").data
        self.assertEqual([d["id"] for d in home["heroDramas"]], ["visible"])
        detail = self.client.get("/api/v1/dramas/visible").data
        self.assertEqual([e["id"] for e in detail["episodes"]], ["visible-libre", "visible-payant"])
        self.assertEqual(detail["episodesCount"], 2)
        self.assertEqual(self.client.get("/api/v1/dramas/visible/episodes/visible-brouillon").status_code, 404)

    def test_publishing_makes_it_appear(self):
        self.client.patch("/api/v1/admin/dramas/cache", {"is_published": True}, format="json", **self.admin)
        self.assertEqual(sorted(self.ids("/api/v1/dramas")), ["cache", "visible"])
        self.client.patch("/api/v1/admin/episodes/visible-brouillon", {"is_published": True}, format="json", **self.admin)
        self.assertEqual(self.client.get("/api/v1/dramas/visible").data["episodesCount"], 3)

    def test_paid_episode_unlocks_with_credits(self):
        # gratuit : lisible sans compte ; payant : verrouillé, sans lien vidéo dans le catalogue
        self.assertEqual(self.client.get("/api/v1/dramas/visible/episodes/visible-libre").data["streamUrl"], "/media/videos/v.mp4")
        self.assertEqual(self.client.get("/api/v1/dramas/visible/episodes/visible-payant").status_code, 403)
        detail = self.client.get("/api/v1/dramas/visible").data["episodes"]
        self.assertTrue(all(e["streamUrl"] is None and e["hasVideo"] for e in detail))
        # un lecteur avec 20 crédits débloque l'épisode à 10 crédits, puis le lit
        User.objects.create_user("lecteur@jotaay.sn", "Secret-2026", full_name="L", coins=20)
        token = self.client.post("/api/v1/auth/login", {"email": "lecteur@jotaay.sn", "password": "Secret-2026"}, format="json").data["accessToken"]
        reader = {"HTTP_AUTHORIZATION": f"Bearer {token}"}
        r = self.client.post("/api/v1/wallet/unlock", {"kind": "episode", "targetId": "visible-payant"}, format="json", **reader)
        self.assertEqual((r.status_code, r.data["coins"]), (200, 10))
        played = self.client.get("/api/v1/dramas/visible/episodes/visible-payant", **reader)
        self.assertEqual((played.status_code, played.data["streamUrl"]), (200, "/media/videos/v.mp4"))
        # un brouillon ne se débloque pas
        r = self.client.post("/api/v1/wallet/unlock", {"kind": "episode", "targetId": "visible-brouillon"}, format="json", **reader)
        self.assertEqual(r.status_code, 404)
