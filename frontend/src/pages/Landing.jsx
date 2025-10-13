import { useEffect } from 'react'
import { Link } from 'react-router-dom'

export default function Landing() {
  useEffect(() => {
    if (window.lucide?.createIcons) {
      window.lucide.createIcons()
    }
  })
  return (
    <div className="min-h-screen bg-gradient-subtle">
      <div className="container max-w-6xl mx-auto py-8 px-4">
        <header className="flex justify-between items-center mb-12">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-gradient-primary rounded-lg flex items-center justify-center mr-3">
              <i data-lucide="check-square" className="w-6 h-6 text-white"></i>
            </div>
            <h1 className="text-3xl font-bold text-gradient-primary">TaskFlow</h1>
          </div>
          <div className="flex gap-4">
            <Link to="/login" className="btn-outline">Log In</Link>
            <Link to="/register" className="btn-primary">
              <i data-lucide="rocket" className="w-4 h-4 mr-2"></i>
              Get Started
            </Link>
          </div>
        </header>

        <section className="text-center mb-16">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-5xl font-bold text-gradient-primary mb-4 animate-fade-in hero-title">Organize Your Life with Ease</h2>
            <p className="text-xl text-slate-600 mb-8 leading-relaxed">
              A task manager app to manage tasks, set priorities, categorize, and track progress. Stay productive and in control of your day.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register" className="btn-primary text-lg px-8 py-3 pulse-glow">
                <i data-lucide="rocket" className="w-5 h-5 mr-2"></i>
                Start Now - It's Free
              </Link>
              <a href="#features" className="btn-outline text-lg px-8 py-3">
                <i data-lucide="info" className="w-5 h-5 mr-2"></i>
                Learn More
              </a>
            </div>
          </div>

          <div className="mt-16 relative">
            <div className="card-gradient p-6 rounded-2xl shadow-elegant max-w-4xl mx-auto float-animation">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Today's Tasks</h3>
                <span className="badge badge-secondary">3 completed</span>
              </div>
              <div className="space-y-3">
                <div className="flex items-center p-3 bg-green-50 rounded-lg">
                  <i data-lucide="check-circle" className="w-5 h-5 text-green-500 mr-3"></i>
                  <span className="flex-1">Design homepage layout</span>
                  <span className="badge badge-secondary">High Priority</span>
                </div>
                <div className="flex items-center p-3 rounded-lg">
                  <i data-lucide="circle" className="w-5 h-5 text-blue-500 mr-3"></i>
                  <span className="flex-1">Write project proposal</span>
                  <span className="badge badge-secondary">Medium Priority</span>
                </div>
                <div className="flex items-center p-3 rounded-lg">
                  <i data-lucide="circle" className="w-5 h-5 text-blue-500 mr-3"></i>
                  <span className="flex-1">Team meeting at 3 PM</span>
                  <span className="badge badge-secondary">Low Priority</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          <div className="card-gradient p-8 rounded-xl shadow-elegant hover-lift animate-fade-in">
            <div className="w-14 h-14 bg-gradient-primary rounded-xl flex items-center justify-center mb-6">
              <i data-lucide="check-square" className="w-7 h-7 text-white"></i>
            </div>
            <h3 className="text-xl font-semibold mb-3">Intuitive Task Management</h3>
            <p className="text-slate-600">Create, edit, and organize tasks with priorities, due dates, and categories. Drag and drop to rearrange your list.</p>
          </div>
          <div className="card-gradient p-8 rounded-xl shadow-elegant hover-lift animate-fade-in" style={{ animationDelay: '100ms' }}>
            <div className="w-14 h-14 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center mb-6">
              <i data-lucide="filter" className="w-7 h-7 text-white"></i>
            </div>
            <h3 className="text-xl font-semibold mb-3">Smart Filters & Search</h3>
            <p className="text-slate-600">Filter by category, priority, or search to find tasks quickly. Save custom filters for repeated use.</p>
          </div>
          <div className="card-gradient p-8 rounded-xl shadow-elegant hover-lift animate-fape-in" style={{ animationDelay: '200ms' }}>
            <div className="w-14 h-14 bg-gradient-to-r from-green-500 to-teal-500 rounded-xl flex items-center justify-center mb-6">
              <i data-lucide="trending-up" className="w-7 h-7 text-white"></i>
            </div>
            <h3 className="text-xl font-semibold mb-3">Progress Tracking</h3>
            <p className="text-slate-600">Monitor completed tasks and overall progress with visual stats and productivity insights.</p>
          </div>
        </section>

        <section className="text-center card-gradient p-12 rounded-2xl shadow-elegant relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-primary"></div>
          <h3 className="text-3xl font-bold text-gradient-primary mb-4">Ready to Boost Your Productivity?</h3>
          <p className="text-slate-600 mb-6 text-lg max-w-2xl mx-auto">Join thousands of users who have transformed their task management with our intuitive platform.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="btn-primary text-lg px-8 py-3">
              <i data-lucide="plus" className="w-5 h-5 mr-2"></i>
              Create Your Free Account
            </Link>
            <Link to="/login" className="btn-outline text-lg px-8 py-3">
              <i data-lucide="log-in" className="w-5 h-5 mr-2"></i>
              Sign In
            </Link>
          </div>
          <p className="text-sm text-slate-500 mt-4">No credit card required. Free forever plan available.</p>
        </section>

        <footer className="mt-16 pt-8 border-t border-slate-200 text-center text-slate-500">
          <p>© 2025 TaskFlow. All rights reserved.</p>
        </footer>
      </div>
    </div>
  )
}





