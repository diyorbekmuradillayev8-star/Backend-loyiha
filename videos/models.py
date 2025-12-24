from django.db import models

class Video(models.Model):
    title = models.CharField(max_length=255, verbose_name="Sarlavha")
    url = models.URLField(verbose_name="Video Havolasi")
    duration = models.PositiveIntegerField(verbose_name="Davomiylik (daqiqa)")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title

    class Meta:
        verbose_name = "Video Dars"
        verbose_name_plural = "Video Darslar"
