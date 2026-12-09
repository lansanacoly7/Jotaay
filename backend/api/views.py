from datetime import timedelta
from math import ceil

from django.conf import settings
from django.contrib.auth import authenticate
from django.db import transaction as db_transaction
from django.db.models import Count, Prefetch, Q
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from .models import (
    Chapter,
    CoinPack,
    Drama,
    Episode,
    Payment,
    ReadProgress,
    SavedDrama,
    SavedStory,
    Story,
    SubscriptionPlan,
    Transaction,
    UnlockedContent,
    User,
    UserSubscription,
    WatchProgress,
)
from .serializers import (
    ChapterDetailSerializer,
    CheckoutRequestSerializer,
    CoinPackSerializer,
    DramaDetailSerializer,
    DramaSummarySerializer,
    EpisodeSerializer,
    LoginSerializer,
    PaymentSerializer,
    ReadProgressInputSerializer,
    ReadProgressSerializer,
    RegisterSerializer,
    StoryDetailSerializer,
    StorySummarySerializer,
    SubscriptionPlanSerializer,
    TransactionSerializer,
    UnlockRequestSerializer,
    UserPreferencesSerializer,
    UserProfileSerializer,
    WatchProgressInputSerializer,
    WatchProgressSerializer,
)


def _user_access_context(request, include_stream_url: bool = False) -> dict:
    user = request.user
    if user and user.is_authenticated:
        unlocked_ids = set(user.unlocked_items.values_list("target_id", flat=True))
        return {
            "unlocked_ids": unlocked_ids,
            "has_pass": user.has_pass,
            "include_stream_url": include_stream_url,
        }
    return {"unlocked_ids": set(), "has_pass": False, "include_stream_url": include_stream_url}


def _paginate(queryset, request):
    try:
        page = max(1, int(request.query_params.get("page", 1)))
    except ValueError:
        page = 1
    try:
        limit = min(50, max(1, int(request.query_params.get("limit", 20))))
    except ValueError:
        limit = 20

    total = queryset.count()
    total_pages = max(1, ceil(total / limit))
    offset = (page - 1) * limit
    items = queryset[offset : offset + limit]
    meta = {"page": page, "limit": limit, "total": total, "totalPages": total_pages}
    return items, meta


# Nombre d'épisodes visibles sur le site (les brouillons ne comptent pas).
_published_episodes = Count("episodes", filter=Q(episodes__is_published=True))


def _fmt_fcfa(amount: int) -> str:
    return f"{amount:,}".replace(",", " ")


# ==================== AUTH ====================


class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]

    @db_transaction.atomic
    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        email = data["email"].lower().strip()
        if User.objects.filter(email=email).exists():
            return Response(
                {"code": "EMAIL_ALREADY_USED", "message": "Un compte existe déjà avec cet email."},
                status=status.HTTP_409_CONFLICT,
            )

        welcome_coins = getattr(settings, "WELCOME_COINS_BONUS", 20)
        user = User.objects.create_user(
            email=email,
            password=data["password"],
            full_name=data["fullName"].strip(),
            phone=data.get("phone") or None,
            coins=welcome_coins,
        )
        Transaction.objects.create(
            user=user,
            title="Crédits de bienvenue",
            detail="Offert à la création du compte JOTAAY",
            amount_label=f"+{welcome_coins} crédits",
            kind="credit",
            provider="wallet",
        )

        refresh = RefreshToken.for_user(user)
        return Response(
            {
                "accessToken": str(refresh.access_token),
                "refreshToken": str(refresh),
                "user": UserProfileSerializer(user).data,
            },
            status=status.HTTP_201_CREATED,
        )


class LoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data["email"].lower().strip()
        password = serializer.validated_data["password"]

        user = authenticate(request, username=email, password=password)
        if not user:
            return Response(
                {"code": "INVALID_CREDENTIALS", "message": "Email ou mot de passe incorrect."},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        refresh = RefreshToken.for_user(user)
        return Response(
            {
                "accessToken": str(refresh.access_token),
                "refreshToken": str(refresh),
                "user": UserProfileSerializer(user).data,
            }
        )


class RefreshTokenView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        token_str = request.data.get("refreshToken")
        if not token_str:
            return Response(
                {"code": "MISSING_REFRESH_TOKEN", "message": "Le refreshToken est obligatoire."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        try:
            old_refresh = RefreshToken(token_str)
            user_id = old_refresh["user_id"]
            user = User.objects.get(id=user_id)
            old_refresh.blacklist()
            new_refresh = RefreshToken.for_user(user)
            return Response(
                {
                    "accessToken": str(new_refresh.access_token),
                    "refreshToken": str(new_refresh),
                }
            )
        except Exception:
            return Response(
                {"code": "INVALID_REFRESH_TOKEN", "message": "Refresh token invalide ou expiré."},
                status=status.HTTP_401_UNAUTHORIZED,
            )


class LogoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        token_str = request.data.get("refreshToken")
        if token_str:
            try:
                RefreshToken(token_str).blacklist()
            except Exception:
                pass
        return Response(status=status.HTTP_204_NO_CONTENT)


# ==================== USERS & PREFERENCES ====================


class MeView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        return Response(UserProfileSerializer(request.user).data)

    def patch(self, request):
        serializer = UserProfileSerializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class MePreferencesView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        return Response(UserPreferencesSerializer(request.user).data)

    def patch(self, request):
        serializer = UserPreferencesSerializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(UserPreferencesSerializer(request.user).data)


# ==================== DISCOVERY ====================


class HomeView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        dramas_qs = list(Drama.objects.filter(is_published=True).annotate(episodes_count=_published_episodes).order_by("display_order"))
        stories_qs = list(Story.objects.filter(is_published=True).order_by("display_order"))

        editor_selection = next((d for d in dramas_qs if d.id == "dunes-et-promesses"), dramas_qs[0] if dramas_qs else None)
        hero_dramas = dramas_qs[:5]
        featured_dramas = dramas_qs[:4]
        curated_dramas = dramas_qs[4:8] or dramas_qs[:3]
        shelf_stories = stories_qs[:4]

        return Response(
            {
                "heroDramas": DramaSummarySerializer(hero_dramas, many=True).data,
                "editorSelection": DramaSummarySerializer(editor_selection).data if editor_selection else None,
                "featuredDramas": DramaSummarySerializer(featured_dramas, many=True).data,
                "curatedDramas": DramaSummarySerializer(curated_dramas, many=True).data,
                "shelfStories": StorySummarySerializer(shelf_stories, many=True).data,
            }
        )


class SearchView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        q = (request.query_params.get("q") or "").strip()
        scope = request.query_params.get("scope", "all")
        try:
            limit = min(30, max(1, int(request.query_params.get("limit", 10))))
        except ValueError:
            limit = 10

        dramas_data = []
        stories_data = []

        if scope in ("all", "dramas"):
            qs = Drama.objects.filter(is_published=True).annotate(episodes_count=_published_episodes)
            if q:
                qs = qs.filter(
                    Q(title__icontains=q)
                    | Q(genre__icontains=q)
                    | Q(country__icontains=q)
                    | Q(synopsis__icontains=q)
                    | Q(director__icontains=q)
                )
            dramas_data = DramaSummarySerializer(qs[:limit], many=True).data

        if scope in ("all", "stories"):
            qs = Story.objects.filter(is_published=True)
            if q:
                qs = qs.filter(
                    Q(title__icontains=q)
                    | Q(author__icontains=q)
                    | Q(genre__icontains=q)
                    | Q(synopsis__icontains=q)
                )
            stories_data = StorySummarySerializer(qs[:limit], many=True).data

        return Response({"dramas": dramas_data, "stories": stories_data})


# ==================== CATALOG - DRAMAS ====================


class DramaListView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        qs = Drama.objects.filter(is_published=True).annotate(episodes_count=_published_episodes)
        q = (request.query_params.get("q") or "").strip()
        category = (request.query_params.get("category") or "").strip()
        exclusive = request.query_params.get("exclusive")

        if q:
            qs = qs.filter(
                Q(title__icontains=q)
                | Q(genre__icontains=q)
                | Q(country__icontains=q)
                | Q(synopsis__icontains=q)
            )
        if category and category.lower() != "tout":
            qs = qs.filter(category__iexact=category)
        if exclusive is not None and exclusive.lower() in ("true", "1"):
            qs = qs.filter(exclusive=True)

        items, meta = _paginate(qs, request)
        return Response({"items": DramaSummarySerializer(items, many=True).data, "meta": meta})


class DramaDetailView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, drama_id: str):
        drama = get_object_or_404(
            Drama.objects.filter(is_published=True).prefetch_related(Prefetch("episodes", queryset=Episode.objects.filter(is_published=True))),
            id=drama_id,
        )
        ctx = _user_access_context(request, include_stream_url=False)
        return Response(DramaDetailSerializer(drama, context=ctx).data)


class EpisodeDetailView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, drama_id: str, episode_id: str):
        episode = get_object_or_404(Episode, id=episode_id, drama_id=drama_id, is_published=True, drama__is_published=True)
        ctx = _user_access_context(request, include_stream_url=True)
        is_unlocked = episode.free or ctx["has_pass"] or (episode.id in ctx["unlocked_ids"])

        if not is_unlocked:
            return Response(
                {
                    "code": "CONTENT_LOCKED",
                    "message": "Cet épisode est réservé aux membres premium ou doit être débloqué avec des crédits.",
                    "details": {"episodeId": episode.id, "price": episode.price},
                },
                status=status.HTTP_403_FORBIDDEN,
            )

        return Response(EpisodeSerializer(episode, context=ctx).data)


# ==================== CATALOG - STORIES ====================


class StoryListView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        qs = Story.objects.filter(is_published=True)
        q = (request.query_params.get("q") or "").strip()
        category = (request.query_params.get("category") or "").strip()

        if q:
            qs = qs.filter(
                Q(title__icontains=q)
                | Q(author__icontains=q)
                | Q(genre__icontains=q)
                | Q(synopsis__icontains=q)
            )
        if category and category.lower() != "tout":
            qs = qs.filter(category__iexact=category)

        items, meta = _paginate(qs, request)
        return Response({"items": StorySummarySerializer(items, many=True).data, "meta": meta})


class StoryDetailView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, story_id: str):
        story = get_object_or_404(
            Story.objects.filter(is_published=True).prefetch_related(Prefetch("chapters", queryset=Chapter.objects.filter(is_published=True))),
            id=story_id,
        )
        ctx = _user_access_context(request)
        return Response(StoryDetailSerializer(story, context=ctx).data)


class ChapterDetailView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, story_id: str, chapter_id: str):
        chapter = get_object_or_404(Chapter, id=chapter_id, story_id=story_id, is_published=True, story__is_published=True)
        ctx = _user_access_context(request)
        return Response(ChapterDetailSerializer(chapter, context=ctx).data)


# ==================== LIBRARY & PROGRESS ====================


class LibraryView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        saved_drama_ids = list(user.saved_dramas.values_list("drama_id", flat=True))
        saved_story_ids = list(user.saved_stories.values_list("story_id", flat=True))
        unlocked_ids = list(user.unlocked_items.values_list("target_id", flat=True))

        watch_qs = user.watch_progresses.order_by("-updated_at")
        latest_watch = watch_qs.first()
        episode_progress_map = {wp.episode_id: round(wp.percent) for wp in watch_qs}

        latest_read = user.read_progresses.order_by("-updated_at").first()

        return Response(
            {
                "savedDramaIds": saved_drama_ids,
                "savedStoryIds": saved_story_ids,
                "unlockedIds": unlocked_ids,
                "watchProgress": WatchProgressSerializer(latest_watch).data if latest_watch else None,
                "readProgress": ReadProgressSerializer(latest_read).data if latest_read else None,
                "episodeProgressMap": episode_progress_map,
            }
        )


class SavedDramaView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, drama_id: str):
        drama = get_object_or_404(Drama, id=drama_id)
        SavedDrama.objects.get_or_create(user=request.user, drama=drama)
        return Response(status=status.HTTP_204_NO_CONTENT)

    def delete(self, request, drama_id: str):
        SavedDrama.objects.filter(user=request.user, drama_id=drama_id).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class SavedStoryView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, story_id: str):
        story = get_object_or_404(Story, id=story_id)
        SavedStory.objects.get_or_create(user=request.user, story=story)
        return Response(status=status.HTTP_204_NO_CONTENT)

    def delete(self, request, story_id: str):
        SavedStory.objects.filter(user=request.user, story_id=story_id).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class WatchProgressView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def put(self, request):
        serializer = WatchProgressInputSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        drama = get_object_or_404(Drama, id=data["dramaId"])
        episode = get_object_or_404(Episode, id=data["episodeId"], drama=drama)

        wp, _ = WatchProgress.objects.update_or_create(
            user=request.user,
            episode=episode,
            defaults={"drama": drama, "percent": data["percent"], "seconds": data["seconds"]},
        )
        return Response(WatchProgressSerializer(wp).data)


class ReadProgressView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def put(self, request):
        serializer = ReadProgressInputSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        story = get_object_or_404(Story, id=data["storyId"])
        chapter = get_object_or_404(Chapter, id=data["chapterId"], story=story)

        rp, _ = ReadProgress.objects.update_or_create(
            user=request.user,
            story=story,
            defaults={
                "chapter": chapter,
                "percent": data["percent"],
                "bookmarked": data.get("bookmarked", False),
            },
        )
        return Response(ReadProgressSerializer(rp).data)


# ==================== MONETIZATION, WALLET & PAYMENTS ====================


class PlanListView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        plans = SubscriptionPlan.objects.all()
        return Response(SubscriptionPlanSerializer(plans, many=True).data)


class CoinPackListView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        packs = CoinPack.objects.all()
        return Response(CoinPackSerializer(packs, many=True).data)


class WalletView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        sub = user.active_subscription
        txs = user.transactions.all()[:50]
        from .serializers import UserSubscriptionSerializer

        return Response(
            {
                "coins": user.coins,
                "hasPass": user.has_pass,
                "subscription": UserSubscriptionSerializer(sub).data if sub else None,
                "transactions": TransactionSerializer(txs, many=True).data,
            }
        )


class WalletUnlockView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    @db_transaction.atomic
    def post(self, request):
        serializer = UnlockRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        kind = serializer.validated_data["kind"]
        target_id = serializer.validated_data["targetId"]

        user = User.objects.select_for_update().get(id=request.user.id)

        if kind == "episode":
            target = get_object_or_404(Episode.objects.select_related("drama"), id=target_id, is_published=True, drama__is_published=True)
            title = "Épisode débloqué"
            detail = f"{target.drama.title} · Ép. {target.number}"
        else:
            target = get_object_or_404(Chapter.objects.select_related("story"), id=target_id, is_published=True, story__is_published=True)
            title = "Chapitre débloqué"
            detail = f"{target.story.title} · Ch. {target.number}"

        if target.free or user.has_pass or UnlockedContent.objects.filter(user=user, kind=kind, target_id=target_id).exists():
            return Response(
                {"code": "ALREADY_UNLOCKED", "message": "Ce contenu est déjà accessible sur votre compte."},
                status=status.HTTP_409_CONFLICT,
            )

        if user.coins < target.price:
            return Response(
                {
                    "code": "INSUFFICIENT_COINS",
                    "message": "Solde de crédits insuffisant pour débloquer ce contenu.",
                    "details": {"required": target.price, "current": user.coins},
                },
                status=status.HTTP_402_PAYMENT_REQUIRED,
            )

        user.coins -= target.price
        user.save(update_fields=["coins"])

        UnlockedContent.objects.create(user=user, kind=kind, target_id=target_id)
        tx = Transaction.objects.create(
            user=user,
            title=title,
            detail=detail,
            amount_label=f"−{target.price} crédits",
            kind="debit",
            provider="wallet",
        )

        return Response(
            {
                "coins": user.coins,
                "unlockedId": target_id,
                "transaction": TransactionSerializer(tx).data,
            }
        )


class CheckoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    @db_transaction.atomic
    def post(self, request):
        serializer = CheckoutRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        kind = data["kind"]
        item_id = data["itemId"]
        provider = data["provider"]
        phone = data["phone"].strip()
        provider_label = "Wave" if provider == "wave" else "Orange Money"

        user = User.objects.select_for_update().get(id=request.user.id)

        if kind == "pack":
            item = get_object_or_404(CoinPack, id=item_id)
            amount = item.price
        else:
            item = get_object_or_404(SubscriptionPlan, id=item_id)
            amount = item.price

        payment = Payment.objects.create(
            user=user,
            kind=kind,
            item_id=item_id,
            provider=provider,
            phone=phone,
            amount=amount,
            currency="XOF",
            status="pending",
        )

        if getattr(settings, "PAYMENT_SANDBOX_MODE", True):
            if kind == "pack":
                user.coins += item.coins
                user.save(update_fields=["coins"])
                tx = Transaction.objects.create(
                    user=user,
                    title=f"Recharge {item.coins} crédits",
                    detail=f"{provider_label} ({phone}) · {_fmt_fcfa(amount)} FCFA",
                    amount_label=f"+{item.coins} crédits",
                    kind="credit",
                    provider=provider,
                )
            else:
                now = timezone.now()
                UserSubscription.objects.create(
                    user=user,
                    plan=item,
                    status="active",
                    started_at=now,
                    expires_at=now + timedelta(days=item.duration_days),
                )
                if item.bonus_coins > 0:
                    user.coins += item.bonus_coins
                    user.save(update_fields=["coins"])
                tx = Transaction.objects.create(
                    user=user,
                    title=item.name,
                    detail=f"{provider_label} ({phone}) · {_fmt_fcfa(amount)} FCFA",
                    amount_label="Premium Actif",
                    kind="subscription",
                    provider=provider,
                )

            payment.status = "succeeded"
            payment.transaction = tx
            payment.save(update_fields=["status", "transaction"])

        return Response(PaymentSerializer(payment).data, status=status.HTTP_201_CREATED)


class PaymentDetailView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, payment_id: str):
        payment = get_object_or_404(Payment, id=payment_id, user=request.user)
        return Response(PaymentSerializer(payment).data)
