import React, { useState, useMemo } from 'react';
import { Task, FilterOptions } from './types/Task';
import { useLocalStorage } from './hooks/useLocalStorage';
import { sortTasks } from './utils/taskUtils';
import { TaskForm } from './components/TaskForm';
import { FilterBar } from './components/FilterBar';
import { TaskStats } from './components/TaskStats';
import { TaskList } from './components/TaskList';
import { Plus, CheckSquare } from 'lucide-react';

function App() {
  const [tasks, setTasks] = useLocalStorage<Task[]>('tasks', []);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [filters, setFilters] = useState<FilterOptions>({
    search: '',
    category: undefined,
    priority: undefined,
    status: undefined,
    sortBy: 'dueDate',
    sortOrder: 'asc'
  });

  const filteredAndSortedTasks = useMemo(() => {
    let filtered = tasks.filter(task => {
      const matchesSearch = !filters.search || 
        task.title.toLowerCase().includes(filters.search.toLowerCase()) ||
        (task.description && task.description.toLowerCase().includes(filters.search.toLowerCase()));
      
      const matchesCategory = !filters.category || task.category === filters.category;
      const matchesPriority = !filters.priority || task.priority === filters.priority;
      const matchesStatus = !filters.status || task.status === filters.status;
      
      return matchesSearch && matchesCategory && matchesPriority && matchesStatus;
    });

    return sortTasks(filtered, filters.sortBy, filters.sortOrder);
  }, [tasks, filters]);

  const handleAddTask = (task: Task) => {
    setTasks([...tasks, task]);
    setIsFormOpen(false);
  };

  const handleUpdateTask = (updatedTask: Task) => {
    setTasks(tasks.map(task => 
      task.id === updatedTask.id ? updatedTask : task
    ));
  };

  const handleDeleteTask = (taskId: string) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      setTasks(tasks.filter(task => task.id !== taskId));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
              <CheckSquare size={24} className="text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-800">TaskMaster Pro</h1>
              <p className="text-gray-600">Organize your life, one task at a time</p>
            </div>
          </div>

          <button
            onClick={() => setIsFormOpen(true)}
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-3 rounded-xl flex items-center space-x-2 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
          >
            <Plus size={20} />
            <span className="font-medium">Add Task</span>
          </button>
        </div>

        {/* Stats */}
        <div className="mb-8">
          <TaskStats tasks={tasks} />
        </div>

        {/* Filters */}
        <div className="mb-8">
          <FilterBar filters={filters} onFiltersChange={setFilters} />
        </div>

        {/* Task List */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800">
              Your Tasks ({filteredAndSortedTasks.length})
            </h2>
            {filters.search || filters.category || filters.priority || filters.status ? (
              <button
                onClick={() => setFilters({
                  search: '',
                  category: undefined,
                  priority: undefined,
                  status: undefined,
                  sortBy: 'dueDate',
                  sortOrder: 'asc'
                })}
                className="text-blue-600 hover:text-blue-700 text-sm font-medium hover:underline"
              >
                Clear Filters
              </button>
            ) : null}
          </div>
          
          <TaskList 
            tasks={filteredAndSortedTasks}
            onUpdateTask={handleUpdateTask}
            onDeleteTask={handleDeleteTask}
          />
        </div>

        {/* Task Form Modal */}
        <TaskForm
          isOpen={isFormOpen}
          onAddTask={handleAddTask}
          onCancel={() => setIsFormOpen(false)}
        />
      </div>
    </div>
  );
}

export default App;