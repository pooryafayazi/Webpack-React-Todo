// frontend\src\components\todo\TodoItem.js
import React from 'react';
import Button from '../ui/Button';

const TodoItem = ({ todo, onDelete, onToggle }) => {
    return (
        <div className={`flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200 transition-all ${todo.isDone ? 'opacity-60' : ''}`}>
            <div className="flex items-center gap-3">
                <input 
                    type="checkbox" 
                    checked={todo.isDone} 
                    onChange={() => onToggle(todo.id)}
                    className="w-5 h-5 cursor-pointer accent-blue-600"
                />
                <span className={`text-gray-700 ${todo.isDone ? 'line-through text-gray-400' : ''}`}>
                    {todo.title}
                </span>
            </div>
            
            <Button 
                variant="danger" 
                className="py-1 px-3 text-xs" 
                onClick={() => onDelete(todo.id)}
            >
                حذف
            </Button>
        </div>
    );
};

export default TodoItem;
