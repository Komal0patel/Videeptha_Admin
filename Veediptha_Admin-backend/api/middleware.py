import logging
import json

logger = logging.getLogger(__name__)

class RequestLogMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        if request.path.startswith('/api/'):
            # Only log interesting methods
            if request.method in ['POST', 'PUT', 'PATCH', 'DELETE']:
                logger.debug(f"API Request: {request.method} {request.path}")
                # We can't easily read request.body here without breaking it for views
                # but we can log the user
                logger.debug(f"User: {request.user}")

        response = self.get_response(request)

        if request.path.startswith('/api/') and response.status_code >= 400:
            logger.warning(f"API Error: {request.method} {request.path} -> {response.status_code}")
            if hasattr(response, 'data'):
                logger.warning(f"Error details: {response.data}")

        return response
