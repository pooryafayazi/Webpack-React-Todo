// src\App.js
import React from 'react';

function App() {
  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">
      <div className="bg-slate-800 p-8 rounded-2xl shadow-2xl border border-slate-700 text-center max-w-md">
        <h1 className="text-4xl font-extrabold text-indigo-400 mb-4 animate-bounce">
         اپ تودو Todo
        </h1>
        <p className="text-slate-300 text-lg leading-relaxed mb-6">
          زیرساخت وب‌پک، بابل و تیل‌ویند با موفقیت بالا آمد. برای تودو اپلیکیشن حرفه‌ای
        </p>
        <div className="inline-block bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-3 rounded-xl transition duration-300 cursor-pointer shadow-lg shadow-indigo-500/30">
           مرحله زیرساخت اکی شد 🚀
        </div>
      </div>
    </div>
  );
}

export default App;
