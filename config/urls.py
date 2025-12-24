from django.contrib import admin
from django.urls import path
from videos.views import index_view, api_videos

urlpatterns = [
    path('admin/', admin.site.urls),
    path('', index_view, name='home'),
    path('api/videos/', api_videos, name='api_videos'),
]
