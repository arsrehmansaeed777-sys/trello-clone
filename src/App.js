import React, { useState, useEffect, useCallback } from 'react';
import Column from './components/Column';
import TaskModal from './components/TaskModal';
import Notification from './components/Notifications';
import ConfirmModal from './components/ConfirmModal';
import './components/Styles.css';

function App() {
  // Load data from localStorage or use defaults
  const loadFromStorage = (key, defaultValue) => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : defaultValue;
    } catch (error) {
      return defaultValue;
    }
  };

  const [tasks, setTasks] = useState(() => 
    loadFromStorage('trello-tasks', [
      {
        id: '1',
        title: 'Welcome to Trello Clone',
        description: 'Drag and drop tasks between columns',
        status: 'todo',
        priority: 'medium',
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        createdAt: new Date().toISOString(),
      },
      {
        id: '2',
        title: 'Add your first task',
        description: 'Click the + button to add a new task',
        status: 'todo',
        priority: 'high',
        dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        createdAt: new Date().toISOString(),
      },
      {
        id: '3',
        title: 'Work on project',
        description: 'Implement drag and drop functionality',
        status: 'progress',
        priority: 'high',
        dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        createdAt: new Date().toISOString(),
      },
      {
        id: '4',
        title: 'Complete research',
        description: 'Gather all required materials',
        status: 'done',
        priority: 'low',
        dueDate: new Date().toISOString().split('T')[0],
        createdAt: new Date().toISOString(),
      },
    ])
  );

  const [columns, setColumns] = useState(() =>
    loadFromStorage('trello-columns', [
      { id: 'todo', title: 'To Do', color: '#e74c3c', icon: '📋', taskLimit: 0 },
      { id: 'progress', title: 'In Progress', color: '#f39c12', icon: '⚡', taskLimit: 0 },
      { id: 'done', title: 'Done', color: '#27ae60', icon: '✅', taskLimit: 0 },
    ])
  );

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [notification, setNotification] = useState({ message: '', type: '' });
  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [dragOverColumn, setDragOverColumn] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  // Save to localStorage whenever tasks or columns change
  useEffect(() => {
    localStorage.setItem('trello-tasks', JSON.stringify(tasks));
    localStorage.setItem('trello-columns', JSON.stringify(columns));
  }, [tasks, columns]);

  // Add global drag end listener to catch all drag end events
  useEffect(() => {
    const handleGlobalDragEnd = () => {
      // Reset all drag states
      setDraggedTaskId(null);
      setDragOverColumn(null);
      setIsDragging(false);
      
      // Remove any leftover dragging classes
      document.querySelectorAll('.dragging').forEach(el => {
        el.classList.remove('dragging');
      });
    };

    // Add global event listeners
    document.addEventListener('dragend', handleGlobalDragEnd);
    document.addEventListener('mouseup', handleGlobalDragEnd);

    return () => {
      document.removeEventListener('dragend', handleGlobalDragEnd);
      document.removeEventListener('mouseup', handleGlobalDragEnd);
    };
  }, []);

  const handleAddTask = (status) => {
    setEditingTask(null);
    setIsModalOpen(true);
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleSaveTask = (taskData) => {
    if (editingTask) {
      // Update existing task
      setTasks(prev => prev.map(task => 
        task.id === editingTask.id 
          ? { ...task, ...taskData, updatedAt: new Date().toISOString() }
          : task
      ));
      showNotification('Task updated successfully!', 'success');
    } else {
      // Add new task
      const newTask = {
        id: Date.now().toString(),
        ...taskData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setTasks(prev => [...prev, newTask]);
      showNotification('Task added successfully!', 'success');
    }
    setIsModalOpen(false);
  };

  const confirmDeleteTask = (taskId) => {
    setTaskToDelete(taskId);
    setIsConfirmModalOpen(true);
  };

  const handleDeleteTask = () => {
    setTasks(prev => prev.filter(task => task.id !== taskToDelete));
    setIsConfirmModalOpen(false);
    setTaskToDelete(null);
    showNotification('Task deleted successfully!', 'success');
  };

  const handleDragStart = useCallback((e, task) => {
    e.dataTransfer.setData('text/plain', task.id);
    e.dataTransfer.effectAllowed = 'move';
    
    setDraggedTaskId(task.id);
    setIsDragging(true);
    
    // Add visual feedback
    setTimeout(() => {
      const element = e.target;
      if (element) {
        element.classList.add('dragging');
      }
    }, 0);
  }, []);

  const handleDragEnd = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Reset drag states
    setDraggedTaskId(null);
    setDragOverColumn(null);
    setIsDragging(false);
    
    // Remove dragging class from the element
    if (e.target) {
      e.target.classList.remove('dragging');
    }
    
    // Also remove from any other elements
    document.querySelectorAll('.dragging').forEach(el => {
      el.classList.remove('dragging');
    });
  }, []);

  const handleDragOver = useCallback((e, columnId) => {
    e.preventDefault();
    if (draggedTaskId) {
      setDragOverColumn(columnId);
    }
    e.dataTransfer.dropEffect = 'move';
  }, [draggedTaskId]);

  const handleDragLeave = useCallback((e) => {
    // Only reset if not dragging over a child element
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setDragOverColumn(null);
    }
  }, []);

  const handleDrop = useCallback((e, targetColumnId) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (draggedTaskId) {
      const draggedTask = tasks.find(task => task.id === draggedTaskId);
      
      if (draggedTask && draggedTask.status !== targetColumnId) {
        setTasks(prev => prev.map(task =>
          task.id === draggedTaskId
            ? { ...task, status: targetColumnId, updatedAt: new Date().toISOString() }
            : task
        ));
        
        const columnNames = {
          'todo': 'To Do',
          'progress': 'In Progress',
          'done': 'Done'
        };
        showNotification(`Task moved to ${columnNames[targetColumnId]}!`, 'info');
      }
    }
    
    // Reset drag states
    setDraggedTaskId(null);
    setDragOverColumn(null);
    setIsDragging(false);
    
    // Clean up any leftover dragging classes
    document.querySelectorAll('.dragging').forEach(el => {
      el.classList.remove('dragging');
    });
  }, [draggedTaskId, tasks]);

  const showNotification = (message, type) => {
    setNotification({ message, type });
    setTimeout(() => setNotification({ message: '', type: '' }), 3000);
  };

  const handleAddColumn = () => {
    const newColumn = {
      id: `column-${Date.now()}`,
      title: 'New Column',
      color: '#000000ff',
      icon: '📌',
      taskLimit: 0,
    };
    setColumns(prev => [...prev, newColumn]);
    showNotification('New column added!', 'success');
  };

  const handleUpdateColumn = (columnId, updates) => {
    setColumns(prev => prev.map(col =>
      col.id === columnId ? { ...col, ...updates } : col
    ));
  };

  const handleDeleteColumn = (columnId) => {
    if (columns.length <= 1) {
      showNotification('Cannot delete the last column!', 'error');
      return;
    }
    
    const remainingColumns = columns.filter(col => col.id !== columnId);
    
    // Move tasks from deleted column to first available column
    if (remainingColumns.length > 0) {
      const newStatus = remainingColumns[0].id;
      setTasks(prev => prev.map(task =>
        task.status === columnId ? { ...task, status: newStatus } : task
      ));
    }
    
    setColumns(prev => prev.filter(col => col.id !== columnId));
    showNotification('Column deleted!', 'success');
  };

  return (
    <div className={`app ${isDragging ? 'dragging-active' : ''}`}>
      <header className="app-header">
        <div className="header-content">
          <h1>
            <span className="app-icon">📋</span> Trello Clone
            <span className="badge">{tasks.length} tasks</span>
          </h1>
          <p className="subtitle">Drag and drop tasks between columns • Data saved automatically</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
            <span>+</span> Add Task
          </button>
          <button className="btn btn-secondary" onClick={handleAddColumn}>
            <span>📌</span> Add Column
          </button>
        </div>
      </header>

      <main className="board-container">
        <div className="columns-wrapper">
          {columns.map(column => {
            const columnTasks = tasks.filter(task => task.status === column.id);
            const isDragOver = dragOverColumn === column.id;
            
            return (
              <Column
                key={column.id}
                column={column}
                tasks={columnTasks}
                isDragOver={isDragOver}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
                onDragOver={(e) => handleDragOver(e, column.id)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, column.id)}
                onAddTask={() => handleAddTask(column.id)}
                onEditTask={handleEditTask}
                onDeleteTask={confirmDeleteTask}
                onUpdateColumn={handleUpdateColumn}
                onDeleteColumn={handleDeleteColumn}
                draggedTaskId={draggedTaskId}
              />
            );
          })}
        </div>
      </main>

      {isModalOpen && (
        <TaskModal
          task={editingTask}
          columns={columns}
          onSave={handleSaveTask}
          onClose={() => setIsModalOpen(false)}
        />
      )}

      {isConfirmModalOpen && (
        <ConfirmModal
          title="Delete Task"
          message="Are you sure you want to delete this task?"
          onConfirm={handleDeleteTask}
          onClose={() => {
            setIsConfirmModalOpen(false);
            setTaskToDelete(null);
          }}
        />
      )}

      {notification.message && (
        <Notification
          message={notification.message}
          type={notification.type}
          onClose={() => setNotification({ message: '', type: '' })}
        />
      )}

      <footer className="app-footer">
        <p>Final Year Project • Trello Clone with Drag & Drop • React</p>
        <div className="footer-info">
          <span>📊 {columns.length} Columns</span>
          <span>💾 Auto-save</span>
          <span>🎯 {tasks.filter(t => t.priority === 'high').length} High Priority</span>
        </div>
      </footer>
    </div>
  );
}

export default App;