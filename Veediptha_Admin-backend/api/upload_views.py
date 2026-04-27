from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework import status
from django.conf import settings
from django.core.files.storage import default_storage
from django.core.files.base import ContentFile
import os
import uuid

class ImageUploadView(APIView):
    parser_classes = (MultiPartParser, FormParser)

    def post(self, request, *args, **kwargs):
        file_obj = request.FILES.get('file')
        if not file_obj:
            return Response({'error': 'No file provided'}, status=status.HTTP_400_BAD_REQUEST)

        # Use original filename
        filename = file_obj.name
        
        # Save file (Django will handle duplicates by adding a suffix if necessary)
        path = default_storage.save(filename, ContentFile(file_obj.read()))

        # Return the path (which is the filename in media/)
        return Response({
            'url': f"/media/{path}",
            'filename': path
        }, status=status.HTTP_201_CREATED)
