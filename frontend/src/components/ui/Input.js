// frontend\src\components\ui\Input.js
import React from 'react';

const Input = ({ type, value, onChange, placeholder, className = "" }) => {
    return (
        <input
            type={type}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            className={`w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${className}`}
        />
    );
};

export default Input;
