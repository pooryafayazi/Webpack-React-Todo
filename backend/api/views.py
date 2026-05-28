# backend\api\views.py
from strawberry.django.views import GraphQLView
from api.context import Context
from .schema import schema
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from strawberry.django.views import GraphQLView


@method_decorator(csrf_exempt, name='dispatch')
class CustomGraphQLView(GraphQLView):
    def get_context(self, request, response):
        return Context(request)

graphql_view = CustomGraphQLView.as_view(schema=schema)
