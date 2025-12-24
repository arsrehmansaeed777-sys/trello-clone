import React, { useState } from 'react';
import Task from './Task';

const Column = ({ 
  column, 
  tasks, 
  isDragOver,
  onDragStart,
  onDragEnd,
  onDragOver,
  onDragLeave,
  onDrop,
  onAddTask,
  onEditTask,
  onDeleteTask,
  onUpdateColumn,
  onDeleteColumn,
  draggedTaskId
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(column.title);
  const [showColorPicker, setShowColorPicker] = useState(false);

  const handleTitleSave = () => {
    if (editTitle.trim()) {
      onUpdateColumn(column.id, { title: editTitle.trim() });
    }
    setIsEditing(false);
  };

  const handleColorSelect = (color) => {
    onUpdateColumn(column.id, { color });
    setShowColorPicker(false);
  };

  const columnColors = [
    '#000000ff', '#383735ff', '#27ae60', '#c1c4c6ff', 
    '#9b59b6', '#1abc9c', '#e67e22', '#7f8c8d'
  ];

  const handleDropWrapper = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onDrop(e);
  };

  const handleDragOverWrapper = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onDragOver(e);
  };

  return (
    <div 
      className={`column ${isDragOver ? 'drag-over' : ''}`}
      onDragOver={handleDragOverWrapper}
      onDragLeave={onDragLeave}
      onDrop={handleDropWrapper}
      data-column-id={column.id}
    >
      <div className="column-header" style={{ backgroundColor: column.color }}>
        <div className="column-header-content">
          {isEditing ? (
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              onBlur={handleTitleSave}
              onKeyPress={(e) => e.key === 'Enter' && handleTitleSave()}
              className="column-title-input"
              autoFocus
            />
          ) : (
            <div className="column-title" onClick={() => setIsEditing(true)}>
              <span className="column-icon">{column.icon}</span>
              <h3>{column.title}</h3>
            </div>
          )}
          <div className="column-actions">
            <div className="color-picker-wrapper">
              <button 
                className="color-picker-btn"
                onClick={() => setShowColorPicker(!showColorPicker)}
                title="Change color"
              >
                🎨
              </button>
              {showColorPicker && (
                <div className="color-picker">
                  {columnColors.map(color => (
                    <button
                      key={color}
                      className="color-option"
                      style={{ backgroundColor: color }}
                      onClick={() => handleColorSelect(color)}
                      title={color}
                    />
                  ))}
                </div>
              )}
            </div>
            <span className="task-count">{tasks.length}</span>
            <button 
              className="delete-column-btn"
              onClick={() => onDeleteColumn(column.id)}
              title="Delete column"
            >
              🗑️
            </button>
          </div>
        </div>
      </div>

      <div className="tasks-container">
        {tasks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">{column.icon}</div>
            <p>No tasks here yet</p>
            <p className="empty-hint">Drag tasks here or add new ones</p>
          </div>
        ) : (
          tasks.map(task => (
            <Task
              key={task.id}
              task={task}
              onDragStart={onDragStart}
              onDragEnd={onDragEnd}
              onEdit={() => onEditTask(task)}
              onDelete={() => onDeleteTask(task.id)}
              draggedTaskId={draggedTaskId}
            />
          ))
        )}
        
        {isDragOver && draggedTaskId && (
          <div className="drop-indicator">
            <div className="drop-message">
              ↓ Drop here to move task
            </div>
          </div>
        )}
      </div>

      <button className="add-task-btn" onClick={() => onAddTask(column.id)}>
        <span>+</span> Add Task
      </button>
    </div>
  );
};

export default Column;