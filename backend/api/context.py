# backend\api\context.py
from strawberry.django.views import TemporalHttpResponse
from django.http import HttpRequest
from api.auth.helpers import get_user_from_request

class Context:
    def __init__(self, request: HttpRequest):
        self.request = request
        
        self.user = get_user_from_request(request)
