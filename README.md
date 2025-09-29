# 📝 TaskFlow API

A modern, feature-rich task manager application built with Django REST Framework. This backend API powers a beautiful React frontend with advanced task management capabilities including priorities, categories, search, filtering, and progress tracking.

## ✨ Features

### 🔐 User Management
- User registration and authentication
- JWT token-based authentication
- User-specific todo isolation

### 📋 Task Management
- Create, read, update, delete todos
- Rich task details (title, description, due dates)
- Priority levels (Low, Medium, High)
- Category organization
- Completion status tracking
- Bulk operations (mark complete, delete multiple)

### 🎯 Advanced Functionality
- **Search**: Find tasks by title or description
- **Filtering**: Filter by category, priority, completion status, due date
- **Sorting**: Sort by creation date, priority, due date, alphabetical
- **Statistics**: Dashboard with completion rates and progress tracking
- **Real-time Stats**: Task counts, overdue alerts, due today notifications

### 📊 Dashboard Analytics
- Total tasks overview
- Completion percentage with progress bars
- Category-wise breakdowns
- High priority task alerts
- Due today and overdue task tracking
- Weekly activity summaries

## 🛠️ Tech Stack

- **Backend**: Django 4.x + Django REST Framework
- **Database**: SQLite (development) / PostgreSQL (production)
- **Authentication**: JWT (SimpleJWT)
- **API**: RESTful API with filtering, search, and pagination
- **Frontend**: React (separate repository)

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- pip
- Virtual environment (recommended)

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd todo-app
   ```

2. **Create virtual environment**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Environment setup**
   ```bash
   # Copy environment template
   cp .env.example .env
   
   # Edit .env with your settings
   # Add SECRET_KEY, DEBUG=True, etc.
   ```

5. **Database setup**
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   python manage.py createsuperuser
   ```

6. **Run the development server**
   ```bash
   python manage.py runserver
   ```

The API will be available at `http://localhost:8000/api/`

## 📚 API Documentation

### Authentication Endpoints
```
POST /api/auth/register/     - Register new user
POST /api/auth/login/        - Login (get JWT tokens)
POST /api/auth/refresh/      - Refresh JWT token
POST /api/auth/verify/       - Verify JWT token
```

### Todo Endpoints
```
GET    /api/todos/           - List todos (with filtering)
POST   /api/todos/           - Create new todo
GET    /api/todos/{id}/      - Get specific todo
PUT    /api/todos/{id}/      - Update todo
PATCH  /api/todos/{id}/      - Partial update
DELETE /api/todos/{id}/      - Delete todo
PATCH  /api/todos/{id}/toggle/ - Toggle completion
```

### Dashboard & Analytics
```
GET /api/stats/              - Dashboard statistics
GET /api/categories/         - List categories
POST /api/categories/        - Create category
```

### Bulk Operations
```
POST /api/bulk-actions/      - Bulk complete/delete tasks
POST /api/clear-completed/   - Clear all completed tasks
```

### Query Parameters (Filtering & Search)

**Filtering Examples:**
```
GET /api/todos/?completed=false              - Only pending tasks
GET /api/todos/?category=1&priority=high     - Work category, high priority
GET /api/todos/?search=project               - Search in title/description
GET /api/todos/?due_today=true               - Due today
GET /api/todos/?overdue=true                 - Overdue tasks
GET /api/todos/?hide_completed=true          - Hide completed tasks
```

**Sorting:**
```
GET /api/todos/?ordering=-created_at         - Newest first
GET /api/todos/?ordering=priority_weight     - By priority
GET /api/todos/?ordering=due_date            - By due date
GET /api/todos/?ordering=title               - Alphabetical
```

## 💾 Database Schema

### Models

**User** (Django's built-in)
- Standard Django user model

**Category**
- `name`: Category name (Work, Personal, etc.)
- `color`: Hex color for UI
- `created_at`: Timestamp

**ToDoItem**
- `user`: Foreign key to User
- `title`: Task title
- `description`: Optional description
- `category`: Foreign key to Category
- `priority`: Choice field (low, medium, high)
- `completed`: Boolean status
- `due_date`: Optional due date
- `created_at`, `updated_at`, `completed_at`: Timestamps

## 🔧 Configuration

### Environment Variables
Create a `.env` file:
```
SECRET_KEY=your-secret-key-here
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
DATABASE_URL=sqlite:///db.sqlite3

# CORS settings for React frontend
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000

# JWT settings
JWT_ACCESS_TOKEN_LIFETIME=60  # minutes
JWT_REFRESH_TOKEN_LIFETIME=7  # days
```

### Key Settings
```python
# settings.py highlights
INSTALLED_APPS = [
    'rest_framework',
    'rest_framework_simplejwt',
    'django_filters',
    'corsheaders',
    'your_app_name',
]

REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': [
        'rest_framework_simplejwt.authentication.JWTAuthentication',
    ],
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.IsAuthenticated',
    ],
    'DEFAULT_FILTER_BACKENDS': [
        'django_filters.rest_framework.DjangoFilterBackend',
        'rest_framework.filters.SearchFilter',
        'rest_framework.filters.OrderingFilter',
    ],
}
```

## 🧪 Testing

Run tests:
```bash
python manage.py test
```

Create sample data:
```bash
python manage.py shell
>>> from your_app.models import Category, ToDoItem
>>> # Create sample categories and todos
```

## 📱 Frontend Integration

This API is designed to work with a React frontend. Example API calls:

```javascript
// Authentication
const login = await fetch('/api/auth/login/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
});

// Get dashboard stats
const stats = await fetch('/api/stats/');

// Filter todos
const todos = await fetch('/api/todos/?category=1&priority=high');

// Create todo
const newTodo = await fetch('/api/todos/', {
    method: 'POST',
    headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`
    },
    body: JSON.stringify({
        title: 'New Task',
        description: 'Task description',
        priority: 'high',
        category: 1
    })
});
```

## 🚀 Deployment

### Production Checklist
- [ ] Set `DEBUG=False`
- [ ] Configure production database (PostgreSQL)
- [ ] Set up proper `SECRET_KEY`
- [ ] Configure `ALLOWED_HOSTS`
- [ ] Set up static file serving
- [ ] Configure CORS for production domains
- [ ] Set up SSL/HTTPS
- [ ] Configure logging

### Deployment Options
- **Heroku**: Easy deployment with Postgres addon
- **DigitalOcean**: App Platform or Droplets
- **AWS**: EC2, ECS, or Elastic Beanstalk
- **Railway**: Simple deployment platform

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Make changes and write tests
4. Run tests: `python manage.py test`
5. Commit changes: `git commit -m "Add new feature"`
6. Push to branch: `git push origin feature/new-feature`
7. Submit a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Troubleshooting

### Common Issues

**Migration Error**: "non-nullable field without default"
```bash
# Solution: Provide default value or delete db and migrate fresh
rm db.sqlite3
python manage.py makemigrations
python manage.py migrate
```

**CORS Issues**: Frontend can't connect to API
```python
# Ensure CORS is configured in settings.py
CORS_ALLOWED_ORIGINS = ["http://localhost:3000"]
```

**JWT Token Issues**: Authentication not working
```python
# Check JWT settings in settings.py
SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(minutes=60),
}
```

## 📞 Support

- Create an issue on GitHub
- Check the Django REST Framework documentation
- Review the API endpoints with tools like Postman or curl

---

## 📈 Roadmap

- [ ] Real-time notifications
- [ ] Task attachments
- [ ] Collaborative todos
- [ ] Mobile app API
- [ ] Advanced analytics
- [ ] Task templates
- [ ] Recurring tasks

Built with ❤️ using Django REST Framework