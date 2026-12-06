"""Admin CRUD serializers for dramas, episodes, stories, and chapters."""

import re

from django.utils.text import slugify
from rest_framework import serializers

from .models import PUBLISH_STATUS_CHOICES, Chapter, Drama, Episode, Story

MEDIA_URL_RE = re.compile(r"^(https?://|/images/|/media/)")
VALID_STATUSES = [c[0] for c in PUBLISH_STATUS_CHOICES]


def validate_media_url(value: str, field_label: str) -> str:
    cleaned = (value or "").strip()
    if not cleaned:
        raise serializers.ValidationError(f"Le champ {field_label} est obligatoire.")
    if not MEDIA_URL_RE.match(cleaned):
        raise serializers.ValidationError(
            f"{field_label} doit être une URL valide (http://, https://, /images/ ou /media/)."
        )
    return cleaned


class AdminDramaWriteSerializer(serializers.ModelSerializer):
    id = serializers.SlugField(max_length=120, required=False, allow_blank=True)
    status = serializers.ChoiceField(choices=VALID_STATUSES, required=False, default="draft")
    ageRating = serializers.CharField(source="age_rating", max_length=20, required=False, default="13+")
    seasonsCount = serializers.IntegerField(source="seasons_count", min_value=1, required=False, default=1)
    qualityBadge = serializers.CharField(source="quality_badge", max_length=30, required=False, default="HD")
    trailerDuration = serializers.CharField(source="trailer_duration", max_length=20, required=False, default="1:45")
    trailerTagline = serializers.CharField(
        source="trailer_tagline", max_length=300, required=False, allow_blank=True, default=""
    )
    trailerUrl = serializers.URLField(source="trailer_url", required=False, allow_null=True, allow_blank=True)
    companionStoryId = serializers.CharField(
        source="companion_story_id", max_length=120, required=False, allow_null=True, allow_blank=True
    )
    cast = serializers.ListField(child=serializers.CharField(max_length=120), required=False, default=list)

    class Meta:
        model = Drama
        fields = [
            "id",
            "status",
            "title",
            "subtitle",
            "genre",
            "category",
            "country",
            "ageRating",
            "seasonsCount",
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

    def validate_image(self, value: str) -> str:
        return validate_media_url(value, "image")

    def validate_banner(self, value: str) -> str:
        return validate_media_url(value, "banner")

    def validate_trailerUrl(self, value: str | None) -> str | None:
        return (value or "").strip() or None

    def validate_companionStoryId(self, value: str | None) -> str | None:
        return (value or "").strip() or None

    def create(self, validated_data):
        slug_id = (validated_data.pop("id", "") or "").strip() or slugify(validated_data["title"])[:110]
        if not slug_id:
            raise serializers.ValidationError({"id": "Impossible de générer un identifiant valide."})
        validated_data["id"] = slug_id
        return super().create(validated_data)

    def update(self, instance, validated_data):
        validated_data.pop("id", None)
        return super().update(instance, validated_data)


class AdminEpisodeWriteSerializer(serializers.ModelSerializer):
    id = serializers.SlugField(max_length=120, required=False, allow_blank=True)
    dramaId = serializers.PrimaryKeyRelatedField(source="drama", queryset=Drama.objects.all())
    status = serializers.ChoiceField(choices=VALID_STATUSES, required=False, default="draft")
    seasonNumber = serializers.IntegerField(source="season_number", min_value=1, required=False, default=1)
    durationMinutes = serializers.IntegerField(source="duration_minutes", min_value=1, required=False)
    durationSeconds = serializers.IntegerField(source="duration_seconds", min_value=1)
    previewCue = serializers.CharField(source="preview_cue", max_length=400, required=False, allow_blank=True, default="")
    streamUrl = serializers.URLField(source="stream_url", required=False, allow_null=True, allow_blank=True)
    duration = serializers.CharField(max_length=30, required=False, allow_blank=True)

    class Meta:
        model = Episode
        validators = []
        fields = [
            "id",
            "dramaId",
            "status",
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
            "streamUrl",
        ]

    def validate_image(self, value: str) -> str:
        return validate_media_url(value, "image")

    def validate_streamUrl(self, value: str | None) -> str | None:
        return (value or "").strip() or None

    def validate(self, attrs):
        free = attrs.get("free", self.instance.free if self.instance else False)
        if free:
            attrs["price"] = 0
        elif attrs.get("price", self.instance.price if self.instance else 0) < 0:
            raise serializers.ValidationError({"price": "Le prix doit être positif ou nul."})

        duration_seconds = attrs.get("duration_seconds")
        if duration_seconds is not None:
            minutes = max(1, round(duration_seconds / 60))
            attrs.setdefault("duration_minutes", minutes)
            if not attrs.get("duration"):
                attrs["duration"] = f"{attrs['duration_minutes']} min"
        return attrs

    def create(self, validated_data):
        drama = validated_data["drama"]
        number = validated_data["number"]
        slug_id = (validated_data.pop("id", "") or "").strip() or f"{drama.id}-e{number}"
        validated_data["id"] = slug_id
        return super().create(validated_data)

    def update(self, instance, validated_data):
        validated_data.pop("id", None)
        return super().update(instance, validated_data)


class AdminStoryWriteSerializer(serializers.ModelSerializer):
    id = serializers.SlugField(max_length=120, required=False, allow_blank=True)
    status = serializers.ChoiceField(choices=VALID_STATUSES, required=False, default="draft")
    totalChaptersLabel = serializers.IntegerField(source="total_chapters_label", min_value=1, required=False, default=1)
    dramaId = serializers.PrimaryKeyRelatedField(
        source="drama", queryset=Drama.objects.all(), required=False, allow_null=True
    )

    class Meta:
        model = Story
        fields = [
            "id",
            "status",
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

    def validate_cover(self, value: str) -> str:
        return validate_media_url(value, "cover")

    def validate_banner(self, value: str) -> str:
        return validate_media_url(value, "banner")

    def create(self, validated_data):
        slug_id = (validated_data.pop("id", "") or "").strip() or slugify(validated_data["title"])[:110]
        if not slug_id:
            raise serializers.ValidationError({"id": "Impossible de générer un identifiant valide."})
        validated_data["id"] = slug_id
        return super().create(validated_data)

    def update(self, instance, validated_data):
        validated_data.pop("id", None)
        return super().update(instance, validated_data)


class AdminChapterWriteSerializer(serializers.ModelSerializer):
    id = serializers.SlugField(max_length=140, required=False, allow_blank=True)
    storyId = serializers.PrimaryKeyRelatedField(source="story", queryset=Story.objects.all())
    status = serializers.ChoiceField(choices=VALID_STATUSES, required=False, default="draft")
    previewLine = serializers.CharField(source="preview_line", required=False, allow_blank=True)
    content = serializers.JSONField()

    class Meta:
        model = Chapter
        validators = []
        fields = [
            "id",
            "storyId",
            "status",
            "number",
            "title",
            "free",
            "price",
            "minutes",
            "previewLine",
            "content",
        ]

    def validate_content(self, value):
        if isinstance(value, str):
            paragraphs = [p.strip() for p in re.split(r"\r?\n\s*\r?\n", value) if p.strip()]
        elif isinstance(value, list):
            paragraphs = [str(p).strip() for p in value if str(p).strip()]
        else:
            raise serializers.ValidationError("Le contenu doit être une liste de paragraphes ou un texte.")

        if not paragraphs:
            raise serializers.ValidationError("Le chapitre doit contenir au moins un paragraphe.")
        return paragraphs

    def validate(self, attrs):
        free = attrs.get("free", self.instance.free if self.instance else False)
        if free:
            attrs["price"] = 0
        elif attrs.get("price", self.instance.price if self.instance else 0) < 0:
            raise serializers.ValidationError({"price": "Le prix doit être positif ou nul."})

        content = attrs.get("content")
        if content and not attrs.get("preview_line"):
            attrs["preview_line"] = content[0][:240]
        return attrs

    def create(self, validated_data):
        story = validated_data["story"]
        number = validated_data["number"]
        slug_id = (validated_data.pop("id", "") or "").strip() or f"{story.id}-c{number}"
        validated_data["id"] = slug_id
        return super().create(validated_data)

    def update(self, instance, validated_data):
        validated_data.pop("id", None)
        return super().update(instance, validated_data)
