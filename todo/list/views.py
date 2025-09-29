from django.shortcuts import render
from .serializers import UserSerializer, ToDoItemSerializer, CategorySerializers, TodoStatsSerializer, BulkUpdateSerializer
from rest_framework import generics, status, filters as filter
from django.contrib.auth.models import User
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.decorators import api_view, permission_classes
from django_filters.rest_framework import DjangoFilterBackend
from .models import Category
from .models import ToDoItem
from django.db.models import Count, Q, When, Case, IntegerField
from datetime import datetime, timedelta
from django.utils import timezone


# Create your views here.

def home(request):
    return render(request, 'list/home.html')

class CreateUserView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [AllowAny]


class CategoryListView(generics.ListAPIView):
    serializer_class = CategorySerializers
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Category.objects.all()


class ToDoListCreateView(generics.ListCreateAPIView):
    serializer_class = ToDoItemSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filter.SearchFilter, filter.OrderingFilter]

    filterset_fields = ['completed', 'category', 'priority']

    search_fields = ['title', 'description']

    ordering_fields = ['due_date', 'priority', 'created_at','title']
    ordering = ['-created_at']

    def get_queryset(self):
        queryset = ToDoItem.objects.filter(user=self.request.user)

        hide_completed = self.request.query_params.get('hide_completed', 'false')
        if hide_completed.lower() == 'true':
            queryset = queryset.filter(completed=False)

        due_today = self.request.query_params.get('due_today', 'false')
        if due_today.lower() == 'true':
            today = datetime.now().date()
            queryset = queryset.filter(due_date__date=today)

        overdue = self.request.query_params.get('overdue', 'false')
        if overdue.lower() == 'true':
            today = datetime.now().date()
            queryset = queryset.filter(due_date__date__lt=today, completed=False)

        high_priority = self.request.query_params.get('high_priority', 'false')
        if high_priority.lower() == 'true':
            queryset = queryset.filter(priority='HIGH')
        return queryset.select_related('category')
    
    def perform_create(self, serializer):
        serializer.save()

    def list(self, request, *args, **kwargs):
        response = super().list(request, *args, **kwargs)
        total_count = self.get_queryset().count()
        response.data = {
            'count': total_count,
            'results': response.data,
            'message': f'Showing {len(response.data)} of {total_count} items.'
        }
        return response

class ToDoItemDetailView(generics.RetrieveUpdateDestroyAPIView):
    from .models import ToDoItem
    from .serializers import ToDoItemSerializer

    queryset = ToDoItem.objects.all()
    serializer_class = ToDoItemSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return ToDoItem.objects.filter(user=self.request.user)
    
class ToDoStatsView(APIView):
    permission_classes = [IsAuthenticated]
    def get(self, request):
        user = request.user
        now =timezone.now()
        today = now.date()
        week_ago = now - timedelta(days=7)

        todos = ToDoItem.objects.filter(user=user)

        total_tasks = todos.count()
        completed_tasks = todos.filter(completed=True).count()
        pending_tasks = todos.filter(completed=False).count()
        high_priority_tasks = todos.filter(priority='HIGH').count()

        due_today_tasks = todos.filter(due_date__date=today, completed=False).count()
        overdue_tasks = todos.filter(due_date__date__lt=today, completed=False).count()
        completion_percentage =( (completed_tasks / total_tasks) * 100 if total_tasks > 0 else 0)

        categories = todos.values('category__name', 'category__color').annotate(
            total= Count('id'),
            completed = Count(Case(When(completed=True, then=1), output_field=IntegerField())),

        )

        category_data = {}

        for cat in categories:
            name = cat['category__name'] or 'Uncategorized'
            category_data[name] = {
                'color': cat.get('category__color','#6B73FF',),
                'total': cat['total'],
                'completed': cat['completed'],
                
            }
        
        tasks_completed_this_week = todos.filter(completed_at__gte=week_ago, completed=True).count()

        tasks_created_this_week = todos.filter(created_at__gte=week_ago).count()

        stats_data = {
            'total_tasks': total_tasks,
            'completed_tasks': completed_tasks,
            'pending_tasks': pending_tasks,
            'high_priority_tasks': high_priority_tasks,
            'due_today_tasks': due_today_tasks,
            'overdue_tasks': overdue_tasks,
            'completion_percentage': round(completion_percentage, 1),
            'categories': category_data,
            'tasks_completed_this_week': tasks_completed_this_week,
            'tasks_created_this_week': tasks_created_this_week,
        }

        serializer = TodoStatsSerializer(stats_data)
        return Response(serializer.data)
    

class BulkActionsView(APIView):
    """
    Handle bulk operations like "Clear All Completed"
    POST /api/bulk-actions/
    """
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = BulkUpdateSerializer(data=request.data, context={'request': request})
        
        if serializer.is_valid():
            task_ids = serializer.validated_data['task_ids']
            action = serializer.validated_data['action']
            
            # Get user's tasks
            tasks = ToDoItem.objects.filter(
                id__in=task_ids,
                user=request.user
            )
            
            if action == 'complete':
                tasks.update(completed=True)
                message = f'Marked {tasks.count()} tasks as complete'
                
            elif action == 'incomplete':
                tasks.update(completed=False)
                message = f'Marked {tasks.count()} tasks as incomplete'
                
            elif action == 'delete':
                count = tasks.count()
                tasks.delete()
                message = f'Deleted {count} tasks'
            
            return Response({
                'message': message,
                'affected_count': count if action == 'delete' else tasks.count()
            })
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def clear_completed_tasks(request):
    """
    Specific endpoint for "Clear Completed Tasks" button
    POST /api/clear-completed/
    """
    completed_tasks = ToDoItem.objects.filter(
        user=request.user,
        completed=True
    )
    
    count = completed_tasks.count()
    completed_tasks.delete()
    
    return Response({
        'message': f'Cleared {count} completed tasks',
        'deleted_count': count
    })

@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def toggle_todo_completion(request, pk):
    """
    Quick endpoint to toggle completion status
    PATCH /api/todos/{id}/toggle/
    """
    try:
        todo = ToDoItem.objects.get(pk=pk, user=request.user)
        todo.completed = not todo.completed
        todo.save()
        
        serializer = ToDoItemSerializer(todo)
        return Response({
            'todo': serializer.data,
            'message': f'Task {"completed" if todo.completed else "reopened"}'
        })
        
    except ToDoItem.DoesNotExist:
        return Response(
            {'error': 'Task not found'}, 
            status=status.HTTP_404_NOT_FOUND
        )



        