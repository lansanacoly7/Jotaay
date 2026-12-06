"""Admin API views (/api/v1/admin/*) protected by JWT + staff role."""

from django.contrib.auth import authenticate
from django.db import IntegrityError
from django.db import transaction as db_transaction
from django.db.models import Count, Q, Sum
from django.shortcuts import get_object_or_404
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from .access import PUBLISHED_STATUS
from .admin_serializers import (
    AdminChapterWriteSerializer,
    AdminDramaWriteSerializer,
    AdminEpisodeWriteSerializer,
    AdminStoryWriteSerializer,
)
from .models import Chapter, Drama, Episode, Payment, Story, User
from .permissions import IsStaffAdmin
from .serializers import (
    ChapterDetailSerializer,
    DramaDetailSerializer,
    DramaSummarySerializer,
    EpisodeSerializer,
    LoginSerializer,
    StoryDetailSerializer,
    StorySummarySerializer,
    UserProfileSerializer,
)


def _admin_context() -> dict:
    return {
        "unlocked_ids": set(),
        "has_pass": True,
        "include_stream_url": True,
        "published_only": False,
    }


class AdminLoginView(APIView):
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
        if not user.is_staff:
            return Response(
                {"code": "ADMIN_REQUIRED", "message": "Ce compte n'a pas les droits administrateur."},
                status=status.HTTP_403_FORBIDDEN,
            )

        refresh = RefreshToken.for_user(user)
        return Response(
            {
                "accessToken": str(refresh.access_token),
                "refreshToken": str(refresh),
                "user": UserProfileSerializer(user).data,
            }
        )


class AdminStatsView(APIView):
    permission_classes = [IsStaffAdmin]

    def get(self, request):
        total_revenue = (
            Payment.objects.filter(status="succeeded").aggregate(total=Sum("amount")).get("total") or 0
        )
        active_subscribers = (
            User.objects.filter(subscriptions__status="active").distinct().count()
        )
        return Response(
            {
                "dramasTotal": Drama.objects.count(),
                "dramasPublished": Drama.objects.filter(status=PUBLISHED_STATUS).count(),
                "episodesTotal": Episode.objects.count(),
                "storiesTotal": Story.objects.count(),
                "storiesPublished": Story.objects.filter(status=PUBLISHED_STATUS).count(),
                "chaptersTotal": Chapter.objects.count(),
                "usersTotal": User.objects.count(),
                "activeSubscribers": active_subscribers,
                "totalRevenueXof": total_revenue,
                "paymentsSucceeded": Payment.objects.filter(status="succeeded").count(),
            }
        )


class AdminMembersView(APIView):
    permission_classes = [IsStaffAdmin]

    def get(self, request):
        users = User.objects.annotate(
            total_spent=Sum("payments__amount", filter=Q(payments__status="succeeded"))
        ).order_by("-created_at")
        items = [
            {
                "id": u.id,
                "fullName": u.full_name,
                "email": u.email,
                "city": u.city,
                "coins": u.coins,
                "hasPass": u.has_pass,
                "isStaff": u.is_staff,
                "isActive": u.is_active,
                "totalSpentXof": u.total_spent or 0,
                "createdAt": u.created_at,
            }
            for u in users
        ]
        return Response({"items": items, "total": len(items)})


class AdminPaymentsView(APIView):
    permission_classes = [IsStaffAdmin]

    def get(self, request):
        payments = Payment.objects.select_related("user").order_by("-created_at")[:100]
        items = [
            {
                "paymentId": p.id,
                "userId": p.user_id,
                "memberName": p.user.full_name,
                "memberEmail": p.user.email,
                "kind": p.kind,
                "itemId": p.item_id,
                "provider": p.provider,
                "phone": p.phone,
                "amount": p.amount,
                "currency": p.currency,
                "status": p.status,
                "createdAt": p.created_at,
            }
            for p in payments
        ]
        return Response({"items": items, "total": len(items)})


# ==================== ADMIN DRAMAS CRUD ====================


class AdminDramaListCreateView(APIView):
    permission_classes = [IsStaffAdmin]

    def get(self, request):
        qs = Drama.objects.annotate(episodes_count=Count("episodes")).order_by("display_order", "title")
        q = (request.query_params.get("q") or "").strip()
        status_filter = (request.query_params.get("status") or "").strip()
        category = (request.query_params.get("category") or "").strip()

        if q:
            qs = qs.filter(Q(title__icontains=q) | Q(genre__icontains=q) | Q(country__icontains=q))
        if status_filter:
            qs = qs.filter(status=status_filter)
        if category:
            qs = qs.filter(category__iexact=category)

        ctx = _admin_context()
        return Response({"items": DramaSummarySerializer(qs, many=True, context=ctx).data, "total": qs.count()})

    def post(self, request):
        serializer = AdminDramaWriteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            with db_transaction.atomic():
                drama = serializer.save()
        except IntegrityError:
            return Response(
                {"code": "DUPLICATE_RESOURCE", "message": "Une série avec cet identifiant existe déjà."},
                status=status.HTTP_409_CONFLICT,
            )
        return Response(DramaDetailSerializer(drama, context=_admin_context()).data, status=status.HTTP_201_CREATED)


class AdminDramaDetailView(APIView):
    permission_classes = [IsStaffAdmin]

    def get(self, request, drama_id: str):
        drama = get_object_or_404(Drama.objects.prefetch_related("episodes"), id=drama_id)
        return Response(DramaDetailSerializer(drama, context=_admin_context()).data)

    def patch(self, request, drama_id: str):
        drama = get_object_or_404(Drama, id=drama_id)
        serializer = AdminDramaWriteSerializer(drama, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        drama = serializer.save()
        return Response(DramaDetailSerializer(drama, context=_admin_context()).data)

    def delete(self, request, drama_id: str):
        drama = get_object_or_404(Drama, id=drama_id)
        drama.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# ==================== ADMIN EPISODES CRUD ====================


class AdminEpisodeListCreateView(APIView):
    permission_classes = [IsStaffAdmin]

    def get(self, request):
        qs = Episode.objects.select_related("drama").order_by("drama_id", "season_number", "number")
        drama_id = (request.query_params.get("dramaId") or "").strip()
        status_filter = (request.query_params.get("status") or "").strip()

        if drama_id:
            qs = qs.filter(drama_id=drama_id)
        if status_filter:
            qs = qs.filter(status=status_filter)

        return Response({"items": EpisodeSerializer(qs, many=True, context=_admin_context()).data, "total": qs.count()})

    def post(self, request):
        serializer = AdminEpisodeWriteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            with db_transaction.atomic():
                episode = serializer.save()
        except IntegrityError:
            return Response(
                {
                    "code": "DUPLICATE_RESOURCE",
                    "message": "Un épisode avec cet identifiant ou ce numéro existe déjà pour cette série.",
                },
                status=status.HTTP_409_CONFLICT,
            )
        return Response(EpisodeSerializer(episode, context=_admin_context()).data, status=status.HTTP_201_CREATED)


class AdminEpisodeDetailView(APIView):
    permission_classes = [IsStaffAdmin]

    def get(self, request, episode_id: str):
        episode = get_object_or_404(Episode, id=episode_id)
        return Response(EpisodeSerializer(episode, context=_admin_context()).data)

    def patch(self, request, episode_id: str):
        episode = get_object_or_404(Episode, id=episode_id)
        serializer = AdminEpisodeWriteSerializer(episode, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        try:
            with db_transaction.atomic():
                episode = serializer.save()
        except IntegrityError:
            return Response(
                {"code": "DUPLICATE_RESOURCE", "message": "Ce numéro d'épisode existe déjà pour cette série."},
                status=status.HTTP_409_CONFLICT,
            )
        return Response(EpisodeSerializer(episode, context=_admin_context()).data)

    def delete(self, request, episode_id: str):
        episode = get_object_or_404(Episode, id=episode_id)
        episode.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# ==================== ADMIN STORIES CRUD ====================


class AdminStoryListCreateView(APIView):
    permission_classes = [IsStaffAdmin]

    def get(self, request):
        qs = Story.objects.order_by("display_order", "title")
        q = (request.query_params.get("q") or "").strip()
        status_filter = (request.query_params.get("status") or "").strip()
        category = (request.query_params.get("category") or "").strip()

        if q:
            qs = qs.filter(Q(title__icontains=q) | Q(author__icontains=q) | Q(genre__icontains=q))
        if status_filter:
            qs = qs.filter(status=status_filter)
        if category:
            qs = qs.filter(category__iexact=category)

        return Response({"items": StorySummarySerializer(qs, many=True, context=_admin_context()).data, "total": qs.count()})

    def post(self, request):
        serializer = AdminStoryWriteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            with db_transaction.atomic():
                story = serializer.save()
        except IntegrityError:
            return Response(
                {"code": "DUPLICATE_RESOURCE", "message": "Une histoire avec cet identifiant existe déjà."},
                status=status.HTTP_409_CONFLICT,
            )
        return Response(StoryDetailSerializer(story, context=_admin_context()).data, status=status.HTTP_201_CREATED)


class AdminStoryDetailView(APIView):
    permission_classes = [IsStaffAdmin]

    def get(self, request, story_id: str):
        story = get_object_or_404(Story.objects.prefetch_related("chapters"), id=story_id)
        return Response(StoryDetailSerializer(story, context=_admin_context()).data)

    def patch(self, request, story_id: str):
        story = get_object_or_404(Story, id=story_id)
        serializer = AdminStoryWriteSerializer(story, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        story = serializer.save()
        return Response(StoryDetailSerializer(story, context=_admin_context()).data)

    def delete(self, request, story_id: str):
        story = get_object_or_404(Story, id=story_id)
        story.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# ==================== ADMIN CHAPTERS CRUD ====================


class AdminChapterListCreateView(APIView):
    permission_classes = [IsStaffAdmin]

    def get(self, request):
        qs = Chapter.objects.select_related("story").order_by("story_id", "number")
        story_id = (request.query_params.get("storyId") or "").strip()
        status_filter = (request.query_params.get("status") or "").strip()

        if story_id:
            qs = qs.filter(story_id=story_id)
        if status_filter:
            qs = qs.filter(status=status_filter)

        return Response({"items": ChapterDetailSerializer(qs, many=True, context=_admin_context()).data, "total": qs.count()})

    def post(self, request):
        serializer = AdminChapterWriteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            with db_transaction.atomic():
                chapter = serializer.save()
        except IntegrityError:
            return Response(
                {
                    "code": "DUPLICATE_RESOURCE",
                    "message": "Un chapitre avec cet identifiant ou ce numéro existe déjà pour cette histoire.",
                },
                status=status.HTTP_409_CONFLICT,
            )
        return Response(ChapterDetailSerializer(chapter, context=_admin_context()).data, status=status.HTTP_201_CREATED)


class AdminChapterDetailView(APIView):
    permission_classes = [IsStaffAdmin]

    def get(self, request, chapter_id: str):
        chapter = get_object_or_404(Chapter, id=chapter_id)
        return Response(ChapterDetailSerializer(chapter, context=_admin_context()).data)

    def patch(self, request, chapter_id: str):
        chapter = get_object_or_404(Chapter, id=chapter_id)
        serializer = AdminChapterWriteSerializer(chapter, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        try:
            with db_transaction.atomic():
                chapter = serializer.save()
        except IntegrityError:
            return Response(
                {"code": "DUPLICATE_RESOURCE", "message": "Ce numéro de chapitre existe déjà pour cette histoire."},
                status=status.HTTP_409_CONFLICT,
            )
        return Response(ChapterDetailSerializer(chapter, context=_admin_context()).data)

    def delete(self, request, chapter_id: str):
        chapter = get_object_or_404(Chapter, id=chapter_id)
        chapter.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
