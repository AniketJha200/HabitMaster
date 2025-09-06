import React, { useState } from 'react';
import { Task, TaskStatus } from '../types/Task';
import { CATEGORIES, PRIORITIES, STATUS_OPTIONS, formatDate, isOverdue } from '../utils/taskUtils';
import { 
  Calendar, 
  Edit3, 
  Trash2, 
  Clock, 
  AlertTriangle,
  CheckCircle2,
  Circle,
  Play
} from 'lucide-react';

interface TaskItemProps {
  task: Task;
  onUpdateTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
}

export const TaskItem: React.FC<TaskItemProps> = ({ task, onUpdateTask, onDeleteTask }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);

  const categoryInfo = CATEGORIES.find(cat => cat.value === task.category);
  const priorityInfo = PRIORITIES.find(pri => pri.value === task.priority);
  const statusInfo = STATUS_OPTIONS.find(status => status.value === task.status);
  const overdue = isOverdue(task);

  const handleStatusChange = (newStatus: TaskStatus) => {
    const updatedTask = {
      ...task,
      status: newStatus,
      updatedAt: new Date(),
      completedAt: newStatus === 'completed' ? new Date() : undefined
    };
    onUpdateTask(updatedTask);
  };

  const handleTitleEdit = () => {
    if (editTitle.trim() && editTitle !== task.title) {
      const updatedTask = {
        ...task,
        title: editTitle.trim(),
        updatedAt: new Date()
      };
      onUpdateTask(updatedTask);
    }
    setIsEditing(false);
  };

  const StatusIcon = () => {
    switch (task.status) {
      case 'completed':
        return <CheckCircle2 size={20} className="text-green-600" />;
      case 'in-progress':
        return <Play size={20} className="text-blue-600" />;
      default:
        return <Circle size={20} className="text-gray-400" />;
    }
  };

  return (
    <div className={`bg-white rounded-xl shadow-sm border-l-4 ${
      task.priority === 'high' ? 'border-red-500' :
      task.priority === 'medium' ? 'border-yellow-500' : 'border-green-500'
    } p-6 hover:shadow-md transition-all duration-200 group`}>
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-4 flex-1">
          <button
            onClick={() => {
              const nextStatus: TaskStatus = 
                task.status === 'pending' ? 'in-progress' :
                task.status === 'in-progress' ? 'completed' : 'pending';
              handleStatusChange(nextStatus);
            }}
            className="mt-1 hover:scale-110 transition-transform"
          >
            <StatusIcon />
          </button>

          <div className="flex-1 min-w-0">
            {isEditing ? (
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                onBlur={handleTitleEdit}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleTitleEdit();
                  if (e.key === 'Escape') {
                    setEditTitle(task.title);
                    setIsEditing(false);
                  }
                }}
                className="w-full px-2 py-1 border border-blue-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                autoFocus
              />
            ) : (
              <h3 
                className={`font-semibold text-lg cursor-pointer hover:text-blue-600 transition-colors ${
                  task.status === 'completed' ? 'line-through text-gray-500' : 'text-gray-800'
                }`}
                onClick={() => setIsEditing(true)}
              >
                {task.title}
              </h3>
            )}

            {task.description && (
              <p className="text-gray-600 mt-1 text-sm leading-relaxed">
                {task.description}
              </p>
            )}

            <div className="flex items-center flex-wrap gap-3 mt-3">
              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${categoryInfo?.color} text-white`}>
                {categoryInfo?.label}
              </span>

              <span className={`text-xs font-medium ${priorityInfo?.color}`}>
                {priorityInfo?.label} Priority
              </span>

              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${statusInfo?.color}`}>
                {statusInfo?.label}
              </span>

              {task.dueDate && (
                <div className={`inline-flex items-center space-x-1 text-xs ${
                  overdue ? 'text-red-600' : 'text-gray-500'
                }`}>
                  {overdue ? <AlertTriangle size={12} /> : <Calendar size={12} />}
                  <span>{formatDate(new Date(task.dueDate))}</span>
                  {overdue && <span className="font-medium">(Overdue)</span>}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => setIsEditing(true)}
            className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            title="Edit task"
          >
            <Edit3 size={16} />
          </button>
          <button
            onClick={() => onDeleteTask(task.id)}
            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            title="Delete task"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
        <div className="flex items-center space-x-1 text-xs text-gray-500">
          <Clock size={12} />
          <span>Created {formatDate(task.createdAt)}</span>
        </div>

        {task.status === 'completed' && task.completedAt && (
          <div className="flex items-center space-x-1 text-xs text-green-600">
            <CheckCircle2 size={12} />
            <span>Completed {formatDate(task.completedAt)}</span>
          </div>
        )}
      </div>
    </div>
  );
};