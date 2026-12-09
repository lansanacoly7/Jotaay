from rest_framework import serializers

from .models import (
    Chapter,
    CoinPack,
    Drama,
    Episode,
    Payment,
    ReadProgress,
    Story,
    SubscriptionPlan,
    Transaction,
    User,
    UserSubscription,
    WatchProgress,
)


class UserPreferencesSerializer(serializers.Serializer):
    defaultQuality = serializers.ChoiceField(
        source="default_quality",
        choices=[c[0] for c in User.QUALITY_CHOICES],
        required=False,
    )
    autoPlayNext = serializers.BooleanField(source="auto_play_next", required=False)
    readerTheme = serializers.ChoiceField(
        source="reader_theme",
        choices=[c[0] for c in User.READER_THEME_CHOICES],
        required=False,
    )
    readerSpacing = serializers.ChoiceField(
        source="reader_spacing",
        choices=[c[0] for c in User.READER_SPACING_CHOICES],
        required=False,
    )
    readerSize = serializers.IntegerField(source="reader_size", min_value=16, max_value=25, required=False)

    def update(self, instance, validated_data):
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save(update_fields=list(validated_data.keys()))
        return instance


class UserSubscriptionSerializer(serializers.ModelSerializer):
    planId = serializers.CharField(source="plan_id")
    startedAt = serializers.DateTimeField(source="started_at")
    expiresAt = serializers.DateTimeField(source="expires_at")

    class Meta:
        model = UserSubscription
        fields = ["planId", "status", "startedAt", "expiresAt"]


class UserProfileSerializer(serializers.ModelSerializer):
    fullName = serializers.CharField(source="full_name")
    avatarUrl = serializers.URLField(source="avatar_url", allow_null=True, required=False)
    hasPass = serializers.BooleanField(source="has_pass", read_only=True)
    subscription = serializers.SerializerMethodField()
    preferences = serializers.SerializerMethodField()
    createdAt = serializers.DateTimeField(source="created_at", read_only=True)

    class Meta:
        model = User
        fields = [
            "id",
            "fullName",
            "email",
            "phone",
            "city",
            "avatarUrl",
            "coins",
            "hasPass",
            "subscription",
            "preferences",
            "createdAt",
        ]
        read_only_fields = ["id", "email", "coins", "hasPass", "subscription", "preferences", "createdAt"]

    def get_subscription(self, obj):
        sub = obj.active_subscription
        return UserSubscriptionSerializer(sub).data if sub else None

    def get_preferences(self, obj):
        return UserPreferencesSerializer(obj).data


class RegisterSerializer(serializers.Serializer):
    fullName = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    phone = serializers.CharField(max_length=40, required=False, allow_blank=True, allow_null=True)
    password = serializers.CharField(min_length=8, write_only=True)


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)


class EpisodeSerializer(serializers.ModelSerializer):
    seasonNumber = serializers.IntegerField(source="season_number")
    durationMinutes = serializers.IntegerField(source="duration_minutes")
    durationSeconds = serializers.IntegerField(source="duration_seconds")
    previewCue = serializers.CharField(source="preview_cue")
    unlocked = serializers.SerializerMethodField()
    streamUrl = serializers.SerializerMethodField()
    hasVideo = serializers.SerializerMethodField()

    class Meta:
        model = Episode
        fields = [
            "id",
            "seasonNumber",
            "number",
            "title",
            "synopsis",
            "duration",
            "durationMinutes",
            "durationSeconds",
            "free",
            "price",
            "image",
            "previewCue",
            "unlocked",
            "streamUrl",
            "hasVideo",
        ]

    def get_hasVideo(self, obj: Episode) -> bool:
        return bool(obj.stream_url)

    def _is_unlocked(self, obj: Episode) -> bool:
        if obj.free:
            return True
        unlocked_ids = self.context.get("unlocked_ids", set())
        has_pass = self.context.get("has_pass", False)
        return has_pass or (obj.id in unlocked_ids)

    def get_unlocked(self, obj: Episode) -> bool:
        return self._is_unlocked(obj)

    def get_streamUrl(self, obj: Episode):
        if not self.context.get("include_stream_url", False):
            return None
        return obj.stream_url if self._is_unlocked(obj) else None


class DramaSummarySerializer(serializers.ModelSerializer):
    ageRating = serializers.CharField(source="age_rating")
    seasonsCount = serializers.IntegerField(source="seasons_count")
    episodesCount = serializers.SerializerMethodField()
    qualityBadge = serializers.CharField(source="quality_badge")
    trailerDuration = serializers.CharField(source="trailer_duration")
    trailerTagline = serializers.CharField(source="trailer_tagline")
    trailerUrl = serializers.URLField(source="trailer_url", allow_null=True)
    companionStoryId = serializers.CharField(source="companion_story_id", allow_null=True)

    class Meta:
        model = Drama
        fields = [
            "id",
            "title",
            "subtitle",
            "genre",
            "category",
            "country",
            "ageRating",
            "seasonsCount",
            "episodesCount",
            "synopsis",
            "year",
            "rating",
            "qualityBadge",
            "cast",
            "director",
            "image",
            "banner",
            "badge",
            "exclusive",
            "trailerDuration",
            "trailerTagline",
            "trailerUrl",
            "companionStoryId",
        ]

    def get_episodesCount(self, obj: Drama) -> int:
        count = getattr(obj, "episodes_count", None)
        return count if count is not None else obj.episodes.filter(is_published=True).count()


class DramaDetailSerializer(DramaSummarySerializer):
    episodes = EpisodeSerializer(many=True, read_only=True)

    class Meta(DramaSummarySerializer.Meta):
        fields = DramaSummarySerializer.Meta.fields + ["episodes"]


class ChapterSummarySerializer(serializers.ModelSerializer):
    previewLine = serializers.CharField(source="preview_line")
    unlocked = serializers.SerializerMethodField()

    class Meta:
        model = Chapter
        fields = ["id", "number", "title", "free", "price", "minutes", "previewLine", "unlocked"]

    def get_unlocked(self, obj: Chapter) -> bool:
        if obj.free:
            return True
        unlocked_ids = self.context.get("unlocked_ids", set())
        has_pass = self.context.get("has_pass", False)
        return has_pass or (obj.id in unlocked_ids)


class ChapterDetailSerializer(ChapterSummarySerializer):
    isPreviewOnly = serializers.SerializerMethodField()
    content = serializers.SerializerMethodField()

    class Meta(ChapterSummarySerializer.Meta):
        fields = ChapterSummarySerializer.Meta.fields + ["isPreviewOnly", "content"]

    def get_isPreviewOnly(self, obj: Chapter) -> bool:
        return not self.get_unlocked(obj)

    def get_content(self, obj: Chapter):
        if self.get_unlocked(obj):
            return obj.content
        return obj.content[:1] if obj.content else []


class StorySummarySerializer(serializers.ModelSerializer):
    totalChaptersLabel = serializers.IntegerField(source="total_chapters_label")
    dramaId = serializers.CharField(source="drama_id", allow_null=True)

    class Meta:
        model = Story
        fields = [
            "id",
            "title",
            "author",
            "genre",
            "category",
            "totalChaptersLabel",
            "synopsis",
            "rating",
            "reads",
            "cover",
            "banner",
            "accent",
            "badge",
            "exclusive",
            "dramaId",
        ]


class StoryDetailSerializer(StorySummarySerializer):
    chapters = ChapterSummarySerializer(many=True, read_only=True)

    class Meta(StorySummarySerializer.Meta):
        fields = StorySummarySerializer.Meta.fields + ["chapters"]


class WatchProgressSerializer(serializers.ModelSerializer):
    dramaId = serializers.CharField(source="drama_id")
    episodeId = serializers.CharField(source="episode_id")
    updatedAt = serializers.SerializerMethodField()

    class Meta:
        model = WatchProgress
        fields = ["dramaId", "episodeId", "percent", "seconds", "updatedAt"]

    def get_updatedAt(self, obj: WatchProgress) -> int:
        return int(obj.updated_at.timestamp() * 1000)


class WatchProgressInputSerializer(serializers.Serializer):
    dramaId = serializers.CharField()
    episodeId = serializers.CharField()
    percent = serializers.FloatField(min_value=0, max_value=100)
    seconds = serializers.FloatField(min_value=0)


class ReadProgressSerializer(serializers.ModelSerializer):
    storyId = serializers.CharField(source="story_id")
    chapterId = serializers.CharField(source="chapter_id")
    updatedAt = serializers.SerializerMethodField()

    class Meta:
        model = ReadProgress
        fields = ["storyId", "chapterId", "percent", "bookmarked", "updatedAt"]

    def get_updatedAt(self, obj: ReadProgress) -> int:
        return int(obj.updated_at.timestamp() * 1000)


class ReadProgressInputSerializer(serializers.Serializer):
    storyId = serializers.CharField()
    chapterId = serializers.CharField()
    percent = serializers.FloatField(min_value=0, max_value=100)
    bookmarked = serializers.BooleanField(required=False, default=False)


class CoinPackSerializer(serializers.ModelSerializer):
    class Meta:
        model = CoinPack
        fields = ["id", "coins", "bonus", "price", "label", "popular"]


class SubscriptionPlanSerializer(serializers.ModelSerializer):
    class Meta:
        model = SubscriptionPlan
        fields = ["id", "name", "price", "period", "badge", "savings", "perks"]


class TransactionSerializer(serializers.ModelSerializer):
    date = serializers.DateTimeField(source="created_at")
    amountLabel = serializers.CharField(source="amount_label")

    class Meta:
        model = Transaction
        fields = ["id", "title", "detail", "date", "amountLabel", "kind", "provider"]


class UnlockRequestSerializer(serializers.Serializer):
    kind = serializers.ChoiceField(choices=["episode", "chapter"])
    targetId = serializers.CharField()


class CheckoutRequestSerializer(serializers.Serializer):
    kind = serializers.ChoiceField(choices=["pack", "subscription"])
    itemId = serializers.CharField()
    provider = serializers.ChoiceField(choices=["wave", "orange"])
    phone = serializers.CharField(max_length=40)


class PaymentSerializer(serializers.ModelSerializer):
    paymentId = serializers.CharField(source="id")
    redirectUrl = serializers.URLField(source="redirect_url", allow_null=True)
    transaction = TransactionSerializer(read_only=True)
    newCoinsBalance = serializers.SerializerMethodField()
    hasPass = serializers.SerializerMethodField()

    class Meta:
        model = Payment
        fields = [
            "paymentId",
            "status",
            "provider",
            "amount",
            "currency",
            "redirectUrl",
            "transaction",
            "newCoinsBalance",
            "hasPass",
        ]

    def get_newCoinsBalance(self, obj: Payment):
        return obj.user.coins if obj.status == "succeeded" else None

    def get_hasPass(self, obj: Payment):
        return obj.user.has_pass if obj.status == "succeeded" else None
