from django.urls import path

from . import admin_views
from .views import (
    ChapterDetailView,
    CheckoutView,
    CoinPackListView,
    DramaDetailView,
    DramaListView,
    EpisodeDetailView,
    HomeView,
    LibraryView,
    LoginView,
    LogoutView,
    MePreferencesView,
    MeView,
    PaymentDetailView,
    PlanListView,
    ReadProgressView,
    RefreshTokenView,
    RegisterView,
    SavedDramaView,
    SavedStoryView,
    SearchView,
    StoryDetailView,
    StoryListView,
    WalletUnlockView,
    WalletView,
    WatchProgressView,
)

urlpatterns = [
    # Auth
    path("auth/register", RegisterView.as_view(), name="auth-register"),
    path("auth/login", LoginView.as_view(), name="auth-login"),
    path("auth/refresh", RefreshTokenView.as_view(), name="auth-refresh"),
    path("auth/logout", LogoutView.as_view(), name="auth-logout"),
    # User & Preferences
    path("me", MeView.as_view(), name="me"),
    path("me/preferences", MePreferencesView.as_view(), name="me-preferences"),
    # Discovery
    path("home", HomeView.as_view(), name="home"),
    path("search", SearchView.as_view(), name="search"),
    # Catalog - Dramas
    path("dramas", DramaListView.as_view(), name="drama-list"),
    path("dramas/<str:drama_id>", DramaDetailView.as_view(), name="drama-detail"),
    path("dramas/<str:drama_id>/episodes/<str:episode_id>", EpisodeDetailView.as_view(), name="episode-detail"),
    # Catalog - Stories
    path("stories", StoryListView.as_view(), name="story-list"),
    path("stories/<str:story_id>", StoryDetailView.as_view(), name="story-detail"),
    path("stories/<str:story_id>/chapters/<str:chapter_id>", ChapterDetailView.as_view(), name="chapter-detail"),
    # Library & Progress
    path("me/library", LibraryView.as_view(), name="me-library"),
    path("me/library/dramas/<str:drama_id>", SavedDramaView.as_view(), name="me-library-drama"),
    path("me/library/stories/<str:story_id>", SavedStoryView.as_view(), name="me-library-story"),
    path("me/progress/watch", WatchProgressView.as_view(), name="me-progress-watch"),
    path("me/progress/read", ReadProgressView.as_view(), name="me-progress-read"),
    # Monetization, Wallet & Payments
    path("monetization/plans", PlanListView.as_view(), name="plans"),
    path("monetization/coin-packs", CoinPackListView.as_view(), name="coin-packs"),
    path("wallet", WalletView.as_view(), name="wallet"),
    path("wallet/unlock", WalletUnlockView.as_view(), name="wallet-unlock"),
    path("payments/checkout", CheckoutView.as_view(), name="payments-checkout"),
    path("payments/<str:payment_id>", PaymentDetailView.as_view(), name="payments-detail"),
    # Administration (personnel uniquement)
    path("admin/login", admin_views.AdminLoginView.as_view(), name="admin-login"),
    path("admin/me", admin_views.AdminMeView.as_view(), name="admin-me"),
    path("admin/upload", admin_views.AdminUploadView.as_view(), name="admin-upload"),
    path("admin/<str:resource>", admin_views.AdminListView.as_view(), name="admin-list"),
    path("admin/<str:resource>/<str:pk>", admin_views.AdminDetailView.as_view(), name="admin-detail"),
]
