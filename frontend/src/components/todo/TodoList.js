// frontend\src\components\todo\TodoList.js
import React from 'react';
import TodoItem from './TodoItem';

const TodoList = ({ todos, onDelete, onToggle }) => {
    if (todos.length === 0) {
        return (
            <div className="text-center py-10 text-gray-400 italic">
                هیچ تسکی برای انجام نیست. استراحت کنید! ☕
            </div>
        );
    }

    return (
        <div className="space-y-3">
            {todos.map(todo => (
                <TodoItem 
                    key={todo.id} 
                    todo={todo} 
                    onDelete={onDelete} 
                    onToggle={onToggle} 
                />
            ))}
        </div>
    );
};

export default TodoList;
