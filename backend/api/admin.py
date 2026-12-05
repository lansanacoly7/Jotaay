from django.contrib import admin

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

admin.site.register(User)
admin.site.register(Drama)
admin.site.register(Episode)
admin.site.register(Story)
admin.site.register(Chapter)
admin.site.register(CoinPack)
admin.site.register(SubscriptionPlan)
admin.site.register(UserSubscription)
admin.site.register(SavedDrama)
admin.site.register(SavedStory)
admin.site.register(UnlockedContent)
admin.site.register(WatchProgress)
admin.site.register(ReadProgress)
admin.site.register(Transaction)
admin.site.register(Payment)
