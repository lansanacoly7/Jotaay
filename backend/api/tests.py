from django.core.management import call_command
from rest_framework.test import APITestCase


class JotaayApiTests(APITestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("seed_jotaay")

    def _register_and_auth(self, email="test@jotaay.sn"):
        res = self.client.post(
            "/api/v1/auth/register",
            {
                "fullName": "Mamadou Diop",
                "email": email,
                "phone": "+221 77 000 00 00",
                "password": "Password123!",
            },
            format="json",
        )
        self.assertEqual(res.status_code, 201)
        token = res.data["accessToken"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
        return res.data

    def test_auth_profile_and_preferences(self):
        auth = self._register_and_auth()
        self.assertEqual(auth["user"]["coins"], 20)
        self.assertFalse(auth["user"]["hasPass"])

        me = self.client.get("/api/v1/me")
        self.assertEqual(me.status_code, 200)
        self.assertEqual(me.data["email"], "test@jotaay.sn")

        pref = self.client.patch(
            "/api/v1/me/preferences",
            {"readerTheme": "sepia", "readerSize": 22, "autoPlayNext": False},
            format="json",
        )
        self.assertEqual(pref.status_code, 200)
        self.assertEqual(pref.data["readerTheme"], "sepia")
        self.assertEqual(pref.data["readerSize"], 22)
        self.assertFalse(pref.data["autoPlayNext"])

    def test_discovery_and_catalog(self):
        home = self.client.get("/api/v1/home")
        self.assertEqual(home.status_code, 200)
        self.assertGreaterEqual(len(home.data["heroDramas"]), 1)

        search = self.client.get("/api/v1/search?q=Dakar")
        self.assertEqual(search.status_code, 200)
        self.assertGreaterEqual(len(search.data["dramas"]), 1)

        dramas = self.client.get("/api/v1/dramas?category=Drame")
        self.assertEqual(dramas.status_code, 200)
        self.assertGreaterEqual(dramas.data["meta"]["total"], 1)

        free_ep = self.client.get("/api/v1/dramas/le-poids-des-heritages/episodes/pdh-e1")
        self.assertEqual(free_ep.status_code, 200)
        self.assertTrue(free_ep.data["streamUrl"])

        locked_ep = self.client.get("/api/v1/dramas/le-poids-des-heritages/episodes/pdh-e3")
        self.assertEqual(locked_ep.status_code, 403)
        self.assertEqual(locked_ep.data["code"], "CONTENT_LOCKED")

        locked_ch = self.client.get(
            "/api/v1/stories/les-lettres-de-saint-louis/chapters/les-lettres-de-saint-louis-c4"
        )
        self.assertEqual(locked_ch.status_code, 200)
        self.assertTrue(locked_ch.data["isPreviewOnly"])
        self.assertEqual(len(locked_ch.data["content"]), 1)

    def test_library_and_progress(self):
        self._register_and_auth("lib@jotaay.sn")

        self.assertEqual(self.client.post("/api/v1/me/library/dramas/le-poids-des-heritages").status_code, 204)
        self.assertEqual(self.client.post("/api/v1/me/library/stories/les-lettres-de-saint-louis").status_code, 204)

        wp = self.client.put(
            "/api/v1/me/progress/watch",
            {"dramaId": "le-poids-des-heritages", "episodeId": "pdh-e1", "percent": 55, "seconds": 1716},
            format="json",
        )
        self.assertEqual(wp.status_code, 200)

        rp = self.client.put(
            "/api/v1/me/progress/read",
            {"storyId": "les-lettres-de-saint-louis", "chapterId": "les-lettres-de-saint-louis-c1", "percent": 80},
            format="json",
        )
        self.assertEqual(rp.status_code, 200)

        lib = self.client.get("/api/v1/me/library")
        self.assertEqual(lib.status_code, 200)
        self.assertIn("le-poids-des-heritages", lib.data["savedDramaIds"])
        self.assertIn("les-lettres-de-saint-louis", lib.data["savedStoryIds"])
        self.assertEqual(lib.data["episodeProgressMap"]["pdh-e1"], 55)

    def test_unlock_and_payments(self):
        self._register_and_auth("pay@jotaay.sn")

        # Débloquer pdh-e3 (10 crédits sur 20 offerts)
        unlock = self.client.post(
            "/api/v1/wallet/unlock",
            {"kind": "episode", "targetId": "pdh-e3"},
            format="json",
        )
        self.assertEqual(unlock.status_code, 200)
        self.assertEqual(unlock.data["coins"], 10)

        # Maintenant l'épisode est accessible
        ep = self.client.get("/api/v1/dramas/le-poids-des-heritages/episodes/pdh-e3")
        self.assertEqual(ep.status_code, 200)
        self.assertTrue(ep.data["streamUrl"])

        # Recharge pack Wave
        topup = self.client.post(
            "/api/v1/payments/checkout",
            {"kind": "pack", "itemId": "pack-popular", "provider": "wave", "phone": "+221 77 123 45 67"},
            format="json",
        )
        self.assertEqual(topup.status_code, 201)
        self.assertEqual(topup.data["status"], "succeeded")
        self.assertEqual(topup.data["newCoinsBalance"], 60)

        # Abonnement Orange Money -> débloque tout le catalogue
        sub = self.client.post(
            "/api/v1/payments/checkout",
            {"kind": "subscription", "itemId": "monthly", "provider": "orange", "phone": "+221 77 999 88 77"},
            format="json",
        )
        self.assertEqual(sub.status_code, 201)
        self.assertTrue(sub.data["hasPass"])

        ep5 = self.client.get("/api/v1/dramas/le-poids-des-heritages/episodes/pdh-e5")
        self.assertEqual(ep5.status_code, 200)

    def test_swagger_docs_and_schema(self):
        self.assertEqual(self.client.get("/api/schema/").status_code, 200)
        self.assertEqual(self.client.get("/api/docs/").status_code, 200)
