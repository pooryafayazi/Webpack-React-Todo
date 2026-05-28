# backend\api\auth\helpers.py
from django.contrib.auth import get_user_model
from .jwt import decode_token

User = get_user_model()

def get_user_from_request(request):
    if not request:
        return None

    auth_header = request.headers.get("Authorization")

    if not auth_header:
        return None

    parts = auth_header.split(" ")

    if len(parts) != 2 or parts[0].lower() != "bearer":
        return None

    token = parts[1]

    payload = decode_token(token)

    if not payload:
        return None

    user_id = payload.get("user_id")

    if not user_id:
        return None

    try:
        user = User.objects.get(id=user_id)
        return user
    except User.DoesNotExist:
        return None

