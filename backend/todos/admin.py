# backend\todos\admin.py
from django.contrib import admin
from .models import Todo


@admin.register(Todo)
class TodoAdmin(admin.ModelAdmin):
    list_display = ("id", "title", "is_done", "owner_username", "owner_email", "created_at", "updated_at",)
    list_display_links = ("id", "title")
    list_editable = ("is_done",)
    list_filter = ("is_done", "created_at", "owner")
    search_fields = ("title", "owner__username", "owner__email",)
    ordering = ("-created_at",)
    list_select_related = ("owner",)
    readonly_fields = ("created_at", "updated_at")
    autocomplete_fields = ("owner",)

    fieldsets = (
        ("Todo", {"fields": ("title", "is_done")}),
        ("Ownership", {"fields": ("owner",)}),
        ("Timestamps", {"fields": ("created_at", "updated_at")}),
    )

    @admin.display(description="Owner Username", ordering="owner__username")
    def owner_username(self, obj: Todo):
        return getattr(obj.owner, "username", "—")

    @admin.display(description="Owner Email", ordering="owner__email")
    def owner_email(self, obj: Todo):
        email = getattr(obj.owner, "email", "")
        return email or "—"

    def get_queryset(self, request):
        qs = super().get_queryset(request)
        return qs.select_related("owner")

    def save_model(self, request, obj, form, change):
        if not change and not obj.owner_id:
            obj.owner = request.user
        super().save_model(request, obj, form, change)
