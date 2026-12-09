"""API d'administration : réservée au personnel (is_staff), authentifiée par JWT.

Routes sous /api/v1/admin/ :
- login, me : connexion et profil du compte
- upload : envoi d'une image ou d'une vidéo, renvoie son adresse
- <ressource> et <ressource>/<id> : liste, création, lecture, modification, suppression
  pour dramas, episodes, stories et chapters.
"""
import uuid
from pathlib import Path

from django.conf import settings
from django.contrib.auth import authenticate
from django.core.files.storage import default_storage
from rest_framework import permissions, serializers, status
from rest_framework.exceptions import NotFound
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from .models import Chapter, Drama, Episode, Story


class IsStaff(permissions.BasePermission):
    def has_permission(self, request, view):
        user = request.user
        return bool(user and user.is_authenticated and user.is_active and user.is_staff)


def _mmss(seconds: int) -> str:
    return f"{seconds // 60}:{seconds % 60:02d}"


class AdminSerializer(serializers.ModelSerializer):
    """Base : ajoute `label` et rend l'identifiant modifiable seulement à la création."""

    label = serializers.SerializerMethodField()

    def get_label(self, obj):
        return str(obj)

    def get_fields(self):
        fields = super().get_fields()
        if self.instance is not None and not hasattr(self.instance, "__iter__"):
            fields["id"].read_only = True
        return fields


# Les liens de médias peuvent être des adresses relatives (/media/...) : on ne valide pas leur forme.
def _link(**kwargs):
    return serializers.CharField(max_length=500, allow_blank=True, allow_null=True, required=False, **kwargs)


class DramaAdminSerializer(AdminSerializer):
    trailer_url = _link()

    class Meta:
        model = Drama
        fields = "__all__"


class EpisodeAdminSerializer(AdminSerializer):
    stream_url = _link()
    duration = serializers.CharField(max_length=30, required=False, allow_blank=True)
    duration_minutes = serializers.IntegerField(min_value=0, required=False)

    class Meta:
        model = Episode
        fields = "__all__"

    def validate(self, attrs):
        # Seule la durée en secondes est saisie : le libellé et les minutes s'en déduisent.
        seconds = attrs.get("duration_seconds")
        if seconds is not None:
            if not attrs.get("duration"):
                attrs["duration"] = _mmss(seconds)
            attrs.setdefault("duration_minutes", max(1, round(seconds / 60)))
        elif self.instance is None:
            raise serializers.ValidationError({"duration_seconds": "Ce champ est obligatoire."})
        if attrs.get("free"):
            attrs["price"] = 0
        elif "price" in attrs and attrs["price"] == 0 and "free" in attrs:
            raise serializers.ValidationError({"price": "Un épisode payant doit avoir un prix supérieur à 0."})
        return attrs


class StoryAdminSerializer(AdminSerializer):
    class Meta:
        model = Story
        fields = "__all__"


class ChapterAdminSerializer(AdminSerializer):
    class Meta:
        model = Chapter
        fields = "__all__"

    def validate(self, attrs):
        if attrs.get("free"):
            attrs["price"] = 0
        elif "price" in attrs and attrs["price"] == 0 and "free" in attrs:
            raise serializers.ValidationError({"price": "Un chapitre payant doit avoir un prix supérieur à 0."})
        return attrs


# ressource -> (modèle, sérialiseur, filtre parent autorisé dans l'URL)
RESOURCES = {
    "dramas": (Drama, DramaAdminSerializer, None),
    "episodes": (Episode, EpisodeAdminSerializer, "drama"),
    "stories": (Story, StoryAdminSerializer, None),
    "chapters": (Chapter, ChapterAdminSerializer, "story"),
}


def _resource(name):
    if name not in RESOURCES:
        raise NotFound("Ressource inconnue.")
    return RESOURCES[name]


class AdminBase(APIView):
    permission_classes = [IsStaff]
    parser_classes = [JSONParser, FormParser, MultiPartParser]


def _user_payload(user):
    return {"id": user.id, "email": user.email, "name": user.full_name}


class AdminLoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        email = str(request.data.get("email", "")).strip().lower()
        user = authenticate(request, username=email, password=request.data.get("password", ""))
        if user is None or not user.is_active:
            return Response({"code": "INVALID_CREDENTIALS", "message": "Adresse e-mail ou mot de passe incorrect."}, status=401)
        if not user.is_staff:
            return Response({"code": "NOT_STAFF", "message": "Ce compte n'a pas accès à l'administration."}, status=403)
        refresh = RefreshToken.for_user(user)
        return Response({"accessToken": str(refresh.access_token), "refreshToken": str(refresh), "user": _user_payload(user)})


class AdminMeView(AdminBase):
    def get(self, request):
        return Response({"user": _user_payload(request.user)})


UPLOADS = {
    "image": ({".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"}, 10 * 1024 * 1024),
    "video": ({".mp4", ".mov", ".webm"}, 500 * 1024 * 1024),
}


class AdminUploadView(AdminBase):
    def post(self, request):
        file = request.FILES.get("file")
        kind = request.data.get("kind", "image")
        if file is None or kind not in UPLOADS:
            return Response({"code": "VALIDATION_ERROR", "message": "Aucun fichier reçu."}, status=400)
        extensions, limit = UPLOADS[kind]
        extension = Path(file.name).suffix.lower()
        if extension not in extensions:
            return Response({"code": "VALIDATION_ERROR", "message": f"Format non accepté ({', '.join(sorted(extensions))})."}, status=400)
        if file.size > limit:
            return Response({"code": "VALIDATION_ERROR", "message": f"Fichier trop lourd (maximum {limit // 1024 // 1024} Mo)."}, status=400)
        name = default_storage.save(f"{kind}s/{uuid.uuid4().hex}{extension}", file)
        return Response({"url": f"{settings.MEDIA_URL}{name}"}, status=status.HTTP_201_CREATED)


class AdminListView(AdminBase):
    def get(self, request, resource):
        model, serializer, parent = _resource(resource)
        queryset = model.objects.all()
        if parent and request.query_params.get(parent):
            queryset = queryset.filter(**{f"{parent}_id": request.query_params[parent]})
        return Response({"items": serializer(queryset, many=True).data})

    def post(self, request, resource):
        _, serializer_class, _ = _resource(resource)
        serializer = serializer_class(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class AdminDetailView(AdminBase):
    def _get(self, resource, pk):
        model, serializer, _ = _resource(resource)
        try:
            return model.objects.get(pk=pk), serializer
        except model.DoesNotExist:
            raise NotFound("Élément introuvable.")

    def get(self, request, resource, pk):
        obj, serializer = self._get(resource, pk)
        return Response(serializer(obj).data)

    def patch(self, request, resource, pk):
        obj, serializer_class = self._get(resource, pk)
        serializer = serializer_class(obj, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    def delete(self, request, resource, pk):
        obj, _ = self._get(resource, pk)
        obj.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
