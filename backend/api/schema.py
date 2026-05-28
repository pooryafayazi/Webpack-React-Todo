# backend\api\schema.py
import strawberry
import strawberry_django
from typing import List, Optional
from todos.models import Todo
from django.contrib.auth import authenticate, get_user_model
from api.auth.jwt import create_access_token
from graphql.error import GraphQLError
# from django.contrib.auth.models import User
from django.contrib.auth.tokens import default_token_generator
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from django.utils.encoding import force_bytes, force_str
from django.core.mail import send_mail
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError


User = get_user_model()

@strawberry.type
class AuthPayload:
    token: str
    message: str
    success: bool

@strawberry.type
class MeType:
    id: strawberry.ID
    username: str
    email: str

@strawberry_django.type(Todo)
class TodoType:
    id: strawberry.ID
    title: str
    is_done: bool
    owner_id: int

@strawberry.type
class Query:
    hello: str = strawberry.field(resolver=lambda: "سلام پوریا!")

    @strawberry_django.field
    def todos(self, info: strawberry.Info) -> List[TodoType]:
        user = info.context.user
        if not user or not user.is_authenticated:
            raise GraphQLError("Unauthorized: please login first.")
        
        return Todo.objects.filter(owner=user).order_by("-created_at")

    @strawberry.field
    def me(self, info: strawberry.Info) -> Optional[MeType]:
        user = info.context.user
        if not user or not user.is_authenticated:
            return None

        return MeType(
            id=user.id,
            username=user.username,
            email=user.email or ""
        )

@strawberry.type
class Mutation:
    @strawberry.mutation
    def register(self, username: str, password: str, email: str) -> str:
        if User.objects.filter(username=username).exists():
            return "این نام کاربری قبلاً انتخاب شده است"
        user = User.objects.create_user(username=username, password=password, email=email)
        return f"کاربر {user.username} با موفقیت ساخته شد"
    @strawberry.mutation
    def login(self, username: str, password: str) -> AuthPayload:
        user = authenticate(username=username, password=password)
        if not user:
            return AuthPayload(token="", message="نام کاربری یا رمز عبور اشتباه است", success=False)
        token = create_access_token(user.id)
        return AuthPayload(token=token, message="با موفقیت وارد شدید", success=True)

    @strawberry.mutation
    def create_todo(self, info: strawberry.Info, title: str) -> Optional[TodoType]:
        user = info.context.user
        
        if not user:
            return None
            
        todo = Todo.objects.create(title=title, owner=user, is_done=False)
        return todo
    
    @strawberry.mutation
    def toggleTodo(self, info: strawberry.Info, id: strawberry.ID) -> TodoType:
        user = info.context.user
        if not user or not user.is_authenticated:
            raise GraphQLError("Unauthorized")

        try:
            todo = Todo.objects.get(id=id, owner=user)
            todo.is_done = not todo.is_done
            todo.save()
            
            return todo
        except Todo.DoesNotExist:
            raise GraphQLError("Todo not found or access denied.")

    @strawberry.mutation
    def updateTodo(self, info: strawberry.Info, id: strawberry.ID, title: str) -> TodoType:
        user = info.context.user
        if not user or not user.is_authenticated:
            raise GraphQLError("Unauthorized")

        try:
            todo = Todo.objects.get(id=id, owner=user)
            todo.title = title
            todo.save()
            return todo
        except Todo.DoesNotExist:
            raise GraphQLError("Todo not found or access denied.")

    @strawberry.mutation
    def deleteTodo(self, info: strawberry.Info, id: strawberry.ID) -> bool:
        user = info.context.user
        if not user or not user.is_authenticated:
            raise GraphQLError("Unauthorized")

        try:
            todo = Todo.objects.get(id=id, owner=user)
            todo.delete()
            return True
        except Todo.DoesNotExist:
            raise GraphQLError("Todo not found or access denied.")
    
    @strawberry.mutation
    def requestPasswordReset(self, email: str) -> bool:
        print("requestPasswordReset called")
        try:
            user = User.objects.get(email=email)
            print("User model:", User)
            print("User pk:", user.pk)
            print("User email:", user.email)
            
            token = default_token_generator.make_token(user)
            
            uid = urlsafe_base64_encode(force_bytes(user.pk))
            print("Generated uid:", uid)
            
            subject = "Password Reset Request"
            message = f"سلام پوریا، از این اطلاعات برای ریست کردن رمز استفاده کن:\nUID: {uid}\nTOKEN: {token}"
            
            send_mail(subject, message, 'admin@todo.com', [user.email])
            return True
        except User.DoesNotExist:
            return True

    @strawberry.mutation
    def confirmPasswordReset(self, uid: str, token: str, newPassword: str) -> bool:
        try:
            id = force_str(urlsafe_base64_decode(uid))
            user = User.objects.get(pk=id)
            
            if default_token_generator.check_token(user, token):
                user.set_password(newPassword)
                user.save()
                return True
            else:
                raise GraphQLError("Invalid or expired token.")
        except (TypeError, ValueError, OverflowError, User.DoesNotExist):
            raise GraphQLError("Invalid request parameters.")
    
    @strawberry.mutation
    def changePassword(self, info: strawberry.Info, oldPassword: str, newPassword: str, newPasswordConfirm: str,) -> AuthPayload:
        user = info.context.user

        if not user or not user.is_authenticated:
            return AuthPayload(token="", message="ابتدا لاگین کنید", success=False)

        if newPassword != newPasswordConfirm:
            return AuthPayload(token="", message="رمز عبور جدید و تکرار آن مطابقت ندارند", success=False)

        if not user.check_password(oldPassword):
            return AuthPayload(token="", message="رمز عبور فعلی اشتباه است", success=False)

        try:
            validate_password(newPassword, user=user)
            
            user.set_password(newPassword)
            user.save()

            new_token = create_access_token(user.id)
            
            return AuthPayload(
                token=new_token, 
                message="رمز عبور با موفقیت تغییر یافت", 
                success=True
            )
            
        except ValidationError as e:
            return AuthPayload(token="", message=" | ".join(e.messages), success=False)
    
schema = strawberry.Schema(query=Query, mutation=Mutation)




