"""Fabrique de courtes vidéos d'illustration à partir des vignettes, pour les épisodes gratuits sans vidéo."""
import subprocess
import tempfile
import urllib.request
from pathlib import Path

from django.core.files import File
from django.core.management.base import BaseCommand

from catalog.models import Episode


class Command(BaseCommand):
    help = 'Ajoute des vidéos de démonstration (6 s, sans son). Nécessite imageio-ffmpeg et un accès Internet.'

    def handle(self, *args, **options):
        import imageio_ffmpeg
        ffmpeg, done = imageio_ffmpeg.get_ffmpeg_exe(), 0
        zoom = ("scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,"
                "zoompan=z='min(zoom+0.0012,1.2)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=150:s=960x540:fps=25,"
                "format=yuv420p")
        for episode in Episode.objects.filter(is_free=True, video='', thumbnail_url__startswith='https://images.unsplash.com/'):
            with tempfile.TemporaryDirectory() as folder:
                picture, clip = Path(folder, 'in.jpg'), Path(folder, 'out.mp4')
                try:
                    request = urllib.request.Request(episode.thumbnail_url, headers={'User-Agent': 'demo-client'})
                    with urllib.request.urlopen(request, timeout=30) as response:
                        picture.write_bytes(response.read())
                    subprocess.run([ffmpeg, '-y', '-i', str(picture), '-vf', zoom, '-frames:v', '150', '-c:v', 'libx264',
                                    '-crf', '28', '-movflags', '+faststart', str(clip)], check=True, capture_output=True)
                except (OSError, subprocess.CalledProcessError) as problem:
                    self.stderr.write(f'{episode} : {problem}')
                    continue
                with clip.open('rb') as handle:
                    episode.video.save(f'demo-{episode.pk}.mp4', File(handle))
                done += 1
        self.stdout.write(f'{done} vidéo(s) de démonstration ajoutée(s).')
