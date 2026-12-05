from django.contrib.auth.models import Group, Permission
from django.core.management.base import BaseCommand

# Les super admins utilisent le statut « superutilisateur » de Django.
ROLES = {
    'Éditeur': {'catalog': ['view', 'add', 'change', 'delete']},
    'Support': {'catalog': ['view'], 'business': ['view_member']},
    'Finance': {'catalog': ['view'], 'business': ['view_member', 'view_payment']},
}


class Command(BaseCommand):
    help = 'Crée ou remet à jour les rôles de l’équipe.'

    def handle(self, *args, **options):
        for name, apps in ROLES.items():
            group, _ = Group.objects.get_or_create(name=name)
            group.permissions.set([
                permission
                for permission in Permission.objects.filter(content_type__app_label__in=apps).select_related('content_type')
                for wanted in apps[permission.content_type.app_label]
                if permission.codename == wanted or permission.codename.split('_')[0] == wanted
            ])
            self.stdout.write(f'Rôle prêt : {name}')
