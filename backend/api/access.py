"""Centralized content visibility and access rules for Jotaay."""

from __future__ import annotations

from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from .models import Chapter, Episode, User

PUBLISHED_STATUS = "published"


def get_user_access_context(user: User | None, *, include_stream_url: bool = False) -> dict:
    """Build a reusable serializer context containing the user's unlocked IDs and pass status."""
    if user is not None and user.is_authenticated:
        unlocked_ids = set(user.unlocked_items.values_list("target_id", flat=True))
        return {
            "unlocked_ids": unlocked_ids,
            "has_pass": user.has_pass,
            "include_stream_url": include_stream_url,
        }
    return {
        "unlocked_ids": set(),
        "has_pass": False,
        "include_stream_url": include_stream_url,
    }


def is_episode_unlocked(episode: Episode, *, has_pass: bool, unlocked_ids: set[str]) -> bool:
    """Return True if the episode is free, covered by an active pass, or individually unlocked."""
    return bool(episode.free or has_pass or episode.id in unlocked_ids)


def is_chapter_unlocked(chapter: Chapter, *, has_pass: bool, unlocked_ids: set[str]) -> bool:
    """Return True if the chapter is free, covered by an active pass, or individually unlocked."""
    return bool(chapter.free or has_pass or chapter.id in unlocked_ids)
