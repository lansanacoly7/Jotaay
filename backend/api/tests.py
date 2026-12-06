"""Comprehensive automated tests for T1 (API contract), T2 (idempotency & access), and T3 (admin CRUD)."""

import yaml
from django.core.management import call_command
from rest_framework.test import APITestCase

from .models import Payment, Transaction, User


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

    def _admin_auth(self):
        res = self.client.post(
            "/api/v1/admin/login",
            {"email": "admin@jotaay.sn", "password": "AdminJotaay2025!"},
            format="json",
        )
        self.assertEqual(res.status_code, 200)
        self.assertTrue(res.data["user"]["isStaff"])
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {res.data['accessToken']}")
        return res.data

    # ==================== T1: AUTH, ERRORS & CONTRACT ====================

    def test_auth_profile_preferences_and_errors(self):
        # 401 on protected endpoint without token
        unauth = self.client.get("/api/v1/me")
        self.assertEqual(unauth.status_code, 401)
        self.assertEqual(unauth.data["code"], "NOT_AUTHENTICATED")

        # Register + 409 on duplicate email
        auth = self._register_and_auth("contract@jotaay.sn")
        self.assertEqual(auth["user"]["coins"], 20)
        self.assertFalse(auth["user"]["hasPass"])
        self.assertFalse(auth["user"]["isStaff"])

        dup = self.client.post(
            "/api/v1/auth/register",
            {"fullName": "Dup", "email": "contract@jotaay.sn", "password": "Password123!"},
            format="json",
        )
        self.assertEqual(dup.status_code, 409)
        self.assertEqual(dup.data["code"], "EMAIL_ALREADY_USED")

        # 401 on invalid login
        bad_login = self.client.post(
            "/api/v1/auth/login",
            {"email": "contract@jotaay.sn", "password": "WrongPassword!"},
            format="json",
        )
        self.assertEqual(bad_login.status_code, 401)
        self.assertEqual(bad_login.data["code"], "INVALID_CREDENTIALS")

        # Refresh token rotation
        ref = self.client.post("/api/v1/auth/refresh", {"refreshToken": auth["refreshToken"]}, format="json")
        self.assertEqual(ref.status_code, 200)
        self.assertIn("accessToken", ref.data)

        # Preferences PATCH
        pref = self.client.patch(
            "/api/v1/me/preferences",
            {"readerTheme": "sepia", "readerSize": 22, "autoPlayNext": False},
            format="json",
        )
        self.assertEqual(pref.status_code, 200)
        self.assertEqual(pref.data["readerTheme"], "sepia")
        self.assertEqual(pref.data["readerSize"], 22)
        self.assertFalse(pref.data["autoPlayNext"])

        # 404 uniform error format
        not_found = self.client.get("/api/v1/dramas/does-not-exist")
        self.assertEqual(not_found.status_code, 404)
        self.assertEqual(not_found.data["code"], "NOT_FOUND")

    def test_openapi_schema_and_swagger_ui(self):
        schema_res = self.client.get("/api/schema/")
        self.assertEqual(schema_res.status_code, 200)
        spec = yaml.safe_load(schema_res.content.decode("utf-8"))
        self.assertEqual(spec["openapi"], "3.0.3")
        for expected_path in (
            "/auth/register",
            "/auth/login",
            "/home",
            "/dramas",
            "/stories",
            "/wallet/unlock",
            "/payments/checkout",
            "/admin/login",
            "/admin/dramas",
            "/admin/episodes",
            "/admin/stories",
            "/admin/chapters",
        ):
            self.assertIn(expected_path, spec["paths"])

        docs_res = self.client.get("/api/docs/")
        self.assertEqual(docs_res.status_code, 200)

    # ==================== T2: IDEMPOTENT PAYMENTS & ACCESS RULES ====================

    def test_idempotent_checkout_with_key_and_conflict(self):
        self._register_and_auth("idem@jotaay.sn")
        payload = {"kind": "pack", "itemId": "pack-popular", "provider": "wave", "phone": "+221 77 123 45 67"}

        first = self.client.post(
            "/api/v1/payments/checkout",
            payload,
            format="json",
            HTTP_IDEMPOTENCY_KEY="req-wave-001",
        )
        self.assertEqual(first.status_code, 201)
        self.assertFalse(first.data["idempotentReplay"])
        self.assertEqual(first.data["newCoinsBalance"], 70)

        # Retry with same Idempotency-Key -> 200, same paymentId, NO double credit
        second = self.client.post(
            "/api/v1/payments/checkout",
            payload,
            format="json",
            HTTP_IDEMPOTENCY_KEY="req-wave-001",
        )
        self.assertEqual(second.status_code, 200)
        self.assertTrue(second.data["idempotentReplay"])
        self.assertEqual(second.data["paymentId"], first.data["paymentId"])
        self.assertEqual(second.data["newCoinsBalance"], 70)

        user = User.objects.get(email="idem@jotaay.sn")
        self.assertEqual(user.coins, 70)
        self.assertEqual(Payment.objects.filter(user=user).count(), 1)
        self.assertEqual(Transaction.objects.filter(user=user, kind="credit").count(), 2)  # welcome + 1 pack

        # Same Idempotency-Key with different payload -> 409 conflict
        conflict = self.client.post(
            "/api/v1/payments/checkout",
            {"kind": "pack", "itemId": "pack-cinema", "provider": "wave", "phone": "+221 77 123 45 67"},
            format="json",
            HTTP_IDEMPOTENCY_KEY="req-wave-001",
        )
        self.assertEqual(conflict.status_code, 409)
        self.assertEqual(conflict.data["code"], "IDEMPOTENCY_KEY_CONFLICT")

    def test_double_click_checkout_without_key_deduplicated(self):
        self._register_and_auth("dblclick@jotaay.sn")
        payload = {"kind": "pack", "itemId": "pack-starter", "provider": "orange", "phone": "+221 77 555 44 33"}

        first = self.client.post("/api/v1/payments/checkout", payload, format="json")
        second = self.client.post("/api/v1/payments/checkout", payload, format="json")

        self.assertEqual(first.status_code, 201)
        self.assertEqual(second.status_code, 200)
        self.assertTrue(second.data["idempotentReplay"])
        self.assertEqual(first.data["paymentId"], second.data["paymentId"])

        user = User.objects.get(email="dblclick@jotaay.sn")
        self.assertEqual(user.coins, 40)  # 20 welcome + 20 starter once
        self.assertEqual(Payment.objects.filter(user=user).count(), 1)

    def test_invalid_phone_rejected_on_checkout(self):
        self._register_and_auth("badphone@jotaay.sn")
        res = self.client.post(
            "/api/v1/payments/checkout",
            {"kind": "pack", "itemId": "pack-starter", "provider": "wave", "phone": "123"},
            format="json",
        )
        self.assertEqual(res.status_code, 400)
        self.assertEqual(res.data["code"], "VALIDATION_ERROR")

    def test_content_access_rules_free_paid_unlocked_pass_and_insufficient_coins(self):
        # Anonymous: free episode OK, paid episode 403, paid chapter preview only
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

        # Authenticated user (20 coins)
        self._register_and_auth("access@jotaay.sn")

        # Unlock pdh-e3 (10 coins) -> 10 remaining
        u1 = self.client.post("/api/v1/wallet/unlock", {"kind": "episode", "targetId": "pdh-e3"}, format="json")
        self.assertEqual(u1.status_code, 200)
        self.assertEqual(u1.data["coins"], 10)

        # Unlocking same episode again -> 409 ALREADY_UNLOCKED
        u1_dup = self.client.post("/api/v1/wallet/unlock", {"kind": "episode", "targetId": "pdh-e3"}, format="json")
        self.assertEqual(u1_dup.status_code, 409)
        self.assertEqual(u1_dup.data["code"], "ALREADY_UNLOCKED")

        # Now pdh-e3 is accessible
        ep3 = self.client.get("/api/v1/dramas/le-poids-des-heritages/episodes/pdh-e3")
        self.assertEqual(ep3.status_code, 200)
        self.assertTrue(ep3.data["streamUrl"])

        # Unlock chapter c4 (10 coins) -> 0 remaining
        u2 = self.client.post(
            "/api/v1/wallet/unlock",
            {"kind": "chapter", "targetId": "les-lettres-de-saint-louis-c4"},
            format="json",
        )
        self.assertEqual(u2.status_code, 200)
        self.assertEqual(u2.data["coins"], 0)

        ch4 = self.client.get("/api/v1/stories/les-lettres-de-saint-louis/chapters/les-lettres-de-saint-louis-c4")
        self.assertFalse(ch4.data["isPreviewOnly"])
        self.assertGreater(len(ch4.data["content"]), 1)

        # Unlock pdh-e4 with 0 coins -> 402 INSUFFICIENT_COINS
        u3 = self.client.post("/api/v1/wallet/unlock", {"kind": "episode", "targetId": "pdh-e4"}, format="json")
        self.assertEqual(u3.status_code, 402)
        self.assertEqual(u3.data["code"], "INSUFFICIENT_COINS")

        # Subscribe to monthly pass -> unlocks pdh-e4 & pdh-e5 immediately
        sub = self.client.post(
            "/api/v1/payments/checkout",
            {"kind": "subscription", "itemId": "monthly", "provider": "orange", "phone": "+221 77 888 99 00"},
            format="json",
        )
        self.assertEqual(sub.status_code, 201)
        self.assertTrue(sub.data["hasPass"])

        ep5 = self.client.get("/api/v1/dramas/le-poids-des-heritages/episodes/pdh-e5")
        self.assertEqual(ep5.status_code, 200)
        self.assertTrue(ep5.data["streamUrl"])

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

    # ==================== T3: ADMIN CRUD & VISIBILITY ====================

    def test_admin_permissions_enforced(self):
        # Regular user cannot login to admin or call admin CRUD
        self._register_and_auth("regular@jotaay.sn")
        denied = self.client.get("/api/v1/admin/dramas")
        self.assertEqual(denied.status_code, 403)
        self.assertEqual(denied.data["code"], "ADMIN_REQUIRED")

        denied_login = self.client.post(
            "/api/v1/admin/login",
            {"email": "regular@jotaay.sn", "password": "Password123!"},
            format="json",
        )
        self.assertEqual(denied_login.status_code, 403)
        self.assertEqual(denied_login.data["code"], "ADMIN_REQUIRED")

    def test_admin_full_crud_and_draft_to_published_workflow(self):
        self._admin_auth()

        # 1. Create drama as draft
        drama_res = self.client.post(
            "/api/v1/admin/dramas",
            {
                "title": "Les Ombres du Plateau",
                "subtitle": "ORIGINAL · SÉNÉGAL",
                "genre": "Thriller",
                "category": "Thriller",
                "country": "Sénégal",
                "synopsis": "Un thriller politique au cœur de Dakar.",
                "year": 2026,
                "director": "Ousmane Sarr",
                "image": "https://cdn.jotaay.sn/posters/ombres.jpg",
                "banner": "https://cdn.jotaay.sn/banners/ombres.jpg",
                "status": "draft",
            },
            format="json",
        )
        self.assertEqual(drama_res.status_code, 201)
        drama_id = drama_res.data["id"]
        self.assertEqual(drama_id, "les-ombres-du-plateau")

        # Draft drama is hidden from public catalog (404)
        self.assertEqual(self.client.get(f"/api/v1/dramas/{drama_id}").status_code, 404)

        # Publish drama via PATCH -> now visible publicly!
        pub = self.client.patch(f"/api/v1/admin/dramas/{drama_id}", {"status": "published"}, format="json")
        self.assertEqual(pub.status_code, 200)
        self.assertEqual(self.client.get(f"/api/v1/dramas/{drama_id}").status_code, 200)

        # 2. Create episode (free=True forces price=0)
        ep_res = self.client.post(
            "/api/v1/admin/episodes",
            {
                "dramaId": drama_id,
                "number": 1,
                "title": "L'appel de minuit",
                "synopsis": "Un coup de fil mystérieux.",
                "durationSeconds": 2700,
                "free": True,
                "price": 15,
                "image": "/images/midnight-in-dakar.jpg",
                "streamUrl": "https://stream.jotaay.sn/hls/ombres/e1.m3u8",
                "status": "published",
            },
            format="json",
        )
        self.assertEqual(ep_res.status_code, 201)
        self.assertEqual(ep_res.data["price"], 0)
        ep_id = ep_res.data["id"]

        # Duplicate episode number -> 409
        ep_dup = self.client.post(
            "/api/v1/admin/episodes",
            {
                "dramaId": drama_id,
                "number": 1,
                "title": "Doublon",
                "synopsis": "Doublon",
                "durationSeconds": 2700,
                "free": False,
                "price": 10,
                "image": "/images/midnight-in-dakar.jpg",
            },
            format="json",
        )
        self.assertEqual(ep_dup.status_code, 409)
        self.assertEqual(ep_dup.data["code"], "DUPLICATE_RESOURCE")

        # 3. Create story + chapter (with raw text split into paragraphs)
        story_res = self.client.post(
            "/api/v1/admin/stories",
            {
                "title": "Chroniques de Gorée",
                "author": "Aminata Fall",
                "genre": "Roman",
                "category": "Drame",
                "synopsis": "Un récit insulaire.",
                "cover": "https://cdn.jotaay.sn/covers/goree.jpg",
                "banner": "https://cdn.jotaay.sn/banners/goree.jpg",
                "status": "published",
                "dramaId": drama_id,
            },
            format="json",
        )
        self.assertEqual(story_res.status_code, 201)
        story_id = story_res.data["id"]

        ch_res = self.client.post(
            "/api/v1/admin/chapters",
            {
                "storyId": story_id,
                "number": 1,
                "title": "Le départ",
                "free": True,
                "price": 0,
                "minutes": 10,
                "content": "Premier paragraphe.\n\nDeuxième paragraphe.",
                "status": "published",
            },
            format="json",
        )
        self.assertEqual(ch_res.status_code, 201)
        self.assertEqual(len(ch_res.data["content"]), 2)
        ch_id = ch_res.data["id"]

        # 4. Stats, members, payments
        stats = self.client.get("/api/v1/admin/stats")
        self.assertEqual(stats.status_code, 200)
        self.assertGreaterEqual(stats.data["dramasTotal"], 9)
        self.assertEqual(self.client.get("/api/v1/admin/members").status_code, 200)
        self.assertEqual(self.client.get("/api/v1/admin/payments").status_code, 200)

        # 5. Cleanup DELETE
        self.assertEqual(self.client.delete(f"/api/v1/admin/chapters/{ch_id}").status_code, 204)
        self.assertEqual(self.client.delete(f"/api/v1/admin/stories/{story_id}").status_code, 204)
        self.assertEqual(self.client.delete(f"/api/v1/admin/episodes/{ep_id}").status_code, 204)
        self.assertEqual(self.client.delete(f"/api/v1/admin/dramas/{drama_id}").status_code, 204)
