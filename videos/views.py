import json
from django.shortcuts import render
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from .models import Video

def index_view(request):
    return render(request, 'videos/index.html')

@csrf_exempt
def api_videos(request):
    if request.method == 'GET':
        videos = list(Video.objects.values('id', 'title', 'url', 'duration'))
        return JsonResponse(videos, safe=False)

    elif request.method == 'POST':
        try:
            data = json.loads(request.body)
            video = Video.objects.create(
                title=data['title'],
                url=data['url'],
                duration=data['duration']
            )
            return JsonResponse({'id': video.id, 'message': 'Created successfully'}, status=201)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=400)

    elif request.method == 'PUT':
        try:
            data = json.loads(request.body)
            video = Video.objects.get(id=data['id'])
            video.title = data['title']
            video.url = data['url']
            video.duration = data['duration']
            video.save()
            return JsonResponse({'message': 'Updated successfully'})
        except Video.DoesNotExist:
            return JsonResponse({'error': 'Video not found'}, status=404)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=400)

    elif request.method == 'DELETE':
        try:
            data = json.loads(request.body)
            video = Video.objects.get(id=data['id'])
            video.delete()
            return JsonResponse({'message': 'Deleted successfully'})
        except Video.DoesNotExist:
            return JsonResponse({'error': 'Video not found'}, status=404)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=400)

    return JsonResponse({'error': 'Method not allowed'}, status=405)
