from django.contrib.auth.models import User
from rest_framework import serializers
from .models import ToDoItem, Category
from django.contrib.auth.password_validation import validate_password



class UserSerializer(serializers.ModelSerializer):
    """
    Serializer for user registration and profile
    """
    password = serializers.CharField(write_only=True, validators=[validate_password])
    password_confirm = serializers.CharField(write_only=True)
    
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'password', 'password_confirm']
        extra_kwargs = {
            'password': {'write_only': True},
        }
    
    def validate(self, attrs):
        """Ensure passwords match"""
        if attrs['password'] != attrs['password_confirm']:
            raise serializers.ValidationError("Passwords don't match.")
        return attrs
    
    def create(self, validated_data):
        """Create user with hashed password"""
        validated_data.pop('password_confirm')  # Remove confirmation field
        user = User.objects.create_user(**validated_data)
        return user
    

class CategorySerializers(serializers.ModelSerializer):
    todo_count= serializers.SerializerMethodField()

    class Meta:
        model= Category
        fields = ['id', 'name', 'color', 'todo_count']

    def get_todo_count(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return ToDoItem.objects.filter(user=request.user, category=obj).count()
        return 0
    


class ToDoItemSerializer(serializers.ModelSerializer):

    category_name = serializers.CharField(source='category.name', read_only=True)
    category_color = serializers.CharField(source='category.color', read_only=True)
    is_overdue = serializers.ReadOnlyField()
    priority_weight = serializers.ReadOnlyField()

    category = serializers.PrimaryKeyRelatedField(queryset=Category.objects.all(), required=False, allow_null=True)


    class Meta:
        model = ToDoItem
        fields = ['id', 'title', 'description', 'completed', 'category', 'category_name', 'category_color', 'due_date', 'priority', 'priority_weight', 'created_at', 'updated_at', 'is_overdue']

    read_only_fields = ['id', 'created_at', 'updated_at', 'completed']

    def validate_title(self, value):
        if not value.strip():
            raise serializers.ValidationError("Title cannot be empty")
        return value.strip()
    
    def to_representation(self, instance):
        data=  super().to_representation(instance)

        if instance.due_date:
            data['due_date'] = instance.due_date.isoformat()
        
        data['priority_display'] = instance.get_priority_display()
        return data

    def create(self, validated_data):
        user = self.context['request'].user
        todo_item = ToDoItem.objects.create(user=user, **validated_data)
        return todo_item
    

class TodoStatsSerializer(serializers.Serializer):


    total_tasks = serializers.IntegerField()
    completed_tasks = serializers.IntegerField()
    pending_tasks = serializers.IntegerField()
    high_priority_tasks = serializers.IntegerField()
    due_today_tasks = serializers.IntegerField()
    overdue_tasks = serializers.IntegerField()
    completion_percentage = serializers.FloatField()

    categories = serializers.DictField()

    task_completed_this_week = serializers.IntegerField()
    task_created_this_week = serializers.IntegerField()

class BulkUpdateSerializer(serializers.Serializer):
     
    task_ids = serializers.ListField(
        child=serializers.IntegerField(),
        allow_empty=False
    )
    
    action = serializers.ChoiceField(choices=[
        ('complete', 'Mark Complete'),
        ('incomplete', 'Mark Incomplete'),
        ('delete', 'Delete'),
    ])
    
    def validate_task_ids(self, value):
        """Ensure all task IDs exist and belong to current user"""
        request = self.context.get('request')
        if not request or not request.user.is_authenticated:
            raise serializers.ValidationError("Authentication required.")
        
        user_tasks = ToDoItem.objects.filter(
            id__in=value, 
            user=request.user
        ).values_list('id', flat=True)
        
        if len(user_tasks) != len(value):
            raise serializers.ValidationError("Some tasks don't exist or don't belong to you.")
    
