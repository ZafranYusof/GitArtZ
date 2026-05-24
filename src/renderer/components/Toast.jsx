import React, { useState, useEffect } from 'react';

export default function Toast({ message, type, onRemove }) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setExiting(true), 3500);
    return () => clearTimeout(timer);
  }, []);

  const colors = {
    success: 'border-term-green/60 bg-term-green/5',
    error: 'border-term-red/60 bg-red-900/20',
    info: 'border-term-border bg-term-surface',
  };

  const icons = {
    success: '[OK]',
    error: '[ERR]',
    info: '[i]',
  };

  const textColors = {
    success: 'text-term-green',
    error: 'text-term-red',
    info: 'text-term-green-muted',
  };

  return (
    <div className={`px-4 py-3 rounded border ${colors[type] || colors.info} text-sm shadow-layered-lg flex items-center gap-3 max-w-sm font-mono ${exiting ? 'toast-exit' : 'toast-enter'}`}
      style={{ boxShadow: type === 'success' ? '0 0 10px rgba(0, 255, 65, 0.2)' : type === 'error' ? '0 0 10px rgba(255, 51, 51, 0.2)' : '0 0 10px rgba(0, 255, 65, 0.1)' }}
    >
      <span className={`text-xs font-bold ${textColors[type] || textColors.info}`}>{icons[type] || icons.info}</span>
      <span className={`leading-snug ${type === 'error' ? 'text-term-red' : 'text-term-green'}`}>{message}</span>
    </div>
  );
}
