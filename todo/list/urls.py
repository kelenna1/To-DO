from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

# App-specific URLs
urlpatterns = [
    # Authentication endpoints
    path('register/', views.CreateUserView.as_view(), name='user-register'),
    
    # Todo CRUD operations
    path('todos/', views.ToDoListCreateView.as_view(), name='todo-list-create'),
    path('todos/<int:pk>/', views.ToDoItemDetailView.as_view(), name='todo-detail'),
    path('todos/<int:pk>/toggle/', views.toggle_todo_completion, name='todo-toggle'),
    
    # Dashboard and stats
    path('stats/', views.ToDoStatsView.as_view(), name='todo-stats'),
    
    # Categories
    path('categories/', views.CategoryListView.as_view(), name='category-list'),
    
    # Bulk operations
    path('bulk-actions/', views.BulkActionsView.as_view(), name='bulk-actions'),
    path('clear-completed/', views.clear_completed_tasks, name='clear-completed'),
]