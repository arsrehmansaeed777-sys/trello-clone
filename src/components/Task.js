import React, { useState, useRef, useEffect } from 'react';

const Task = ({ task, onDragStart, onDragEnd, onEdit, onDelete, draggedTaskId }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isLocalDragging, setIsLocalDragging] = useState(false);
  const taskRef = useRef(null);

  // Determine if this task is being dragged
  const isDragging = draggedTaskId === task.id;

  // Sync local dragging state with prop
  useEffect(() => {
    if (!draggedTaskId && isLocalDragging) {
      setIsLocalDragging(false);
      if (taskRef.current) {
        taskRef.current.classList.remove('dragging');
      }
    }
  }, [draggedTaskId, isLocalDragging]);

  const handleDragStart = (e) => {
    // Mark as dragging locally
    setIsLocalDragging(true);
    
    // Set drag data
    e.dataTransfer.setData('text/plain', task.id);
    e.dataTransfer.effectAllowed = 'move';
    
    // Call parent drag start
    onDragStart(e, task);
    
    // Add dragging class after a short delay
    setTimeout(() => {
      if (taskRef.current) {
        taskRef.current.classList.add('dragging');
      }
    }, 0);
  };

  const handleDragEnd = (e) => {
    // Reset local dragging state
    setIsLocalDragging(false);
    
    // Remove dragging class immediately
    if (taskRef.current) {
      taskRef.current.classList.remove('dragging');
    }
    
    // Call parent drag end
    onDragEnd(e);
  };

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'high': return '#e74c3c';
      case 'medium': return '#f39c12';
      case 'low': return '#27ae60';
      default: return '#3498db';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  const isOverdue = () => {
    if (!task.dueDate) return false;
    const dueDate = new Date(task.dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return dueDate < today;
  };

  // Determine if we should show the dragging state
  const shouldShowDragging = isDragging || isLocalDragging;

  return (
    <div 
      ref={taskRef}
      className={`task ${shouldShowDragging ? 'dragging' : ''}`}
      draggable="true"
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      data-task-id={task.id}
      style={{
        borderLeftColor: getPriorityColor(task.priority),
      }}
    >
      <div className="task-content">
        <div className="task-header">
          <div className="task-title-wrapper">
            <h4 className="task-title">{task.title}</h4>
            <span 
              className="priority-badge"
              style={{ backgroundColor: getPriorityColor(task.priority) }}
            >
              {task.priority.charAt(0).toUpperCase()}
            </span>
          </div>
          
          {(isHovered || shouldShowDragging) && (
            <div className="task-actions">
              <button 
                className="task-action-btn edit-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit();
                }}
                title="Edit task"
              >
                ✏️
              </button>
              <button 
                className="task-action-btn delete-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete();
                }}
                title="Delete task"
              >
                🗑️
              </button>
            </div>
          )}
        </div>
        
        {task.description && (
          <p className="task-description">{task.description}</p>
        )}
        
        <div className="task-footer">
          <div className="task-meta">
            {task.dueDate && (
              <div className="due-date" style={{ color: isOverdue() ? '#e74c3c' : '#7f8c8d' }}>
                📅 {formatDate(task.dueDate)}
                {isOverdue() && (
                  <span className="overdue-badge">
                    ⚠️ Overdue
                  </span>
                )}
              </div>
            )}
            {task.createdAt && (
              <div className="task-age">
                🕐 {new Date(task.createdAt).toLocaleDateString()}
              </div>
            )}
          </div>
          
          <div className="task-status">
            <div 
              className="priority-indicator"
              style={{ backgroundColor: getPriorityColor(task.priority) }}
            />
          </div>
        </div>
      </div>
      
      <div className="task-drag-handle">
        ⋮⋮
      </div>
    </div>
  );
};

export default Task;