import React, { useState, useCallback } from 'react';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS_SHORT = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export default function DatePickerModal({ onClose, excludedDates, setExcludedDates, selectedYears }) {
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(selectedYears[0] || new Date().getFullYear());
  const [rangeStart, setRangeStart] = useState(null);

  const getDaysInMonth = (month, year) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (month, year) => new Date(year, month, 1).getDay();

  const formatDate = (year, month, day) => {
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  };

  const isExcluded = useCallback((dateStr) => {
    return excludedDates.includes(dateStr);
  }, [excludedDates]);

  const handleDayClick = (day) => {
    const dateStr = formatDate(currentYear, currentMonth, day);

    if (rangeStart) {
      const start = new Date(rangeStart);
      const end = new Date(dateStr);
      const [from, to] = start <= end ? [start, end] : [end, start];

      const newDates = [];
      const current = new Date(from);
      while (current <= to) {
        const ds = current.toISOString().split('T')[0];
        if (!excludedDates.includes(ds)) {
          newDates.push(ds);
        }
        current.setDate(current.getDate() + 1);
      }

      setExcludedDates([...excludedDates, ...newDates]);
      setRangeStart(null);
    } else {
      if (isExcluded(dateStr)) {
        setExcludedDates(excludedDates.filter(d => d !== dateStr));
      } else {
        setRangeStart(dateStr);
      }
    }
  };

  const handleSingleSelect = (day) => {
    const dateStr = formatDate(currentYear, currentMonth, day);
    if (isExcluded(dateStr)) {
      setExcludedDates(excludedDates.filter(d => d !== dateStr));
    } else {
      setExcludedDates([...excludedDates, dateStr]);
    }
    setRangeStart(null);
  };

  const prevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(y => y - 1);
    } else {
      setCurrentMonth(m => m - 1);
    }
  };

  const nextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(y => y + 1);
    } else {
      setCurrentMonth(m => m + 1);
    }
  };

  const clearAll = () => {
    setExcludedDates([]);
    setRangeStart(null);
  };

  const daysInMonth = getDaysInMonth(currentMonth, currentYear);
  const firstDay = getFirstDayOfMonth(currentMonth, currentYear);
  const sortedExcluded = [...excludedDates].sort();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 animate-fade-in">
      <div className="bg-term-surface border border-term-border rounded-lg shadow-layered-lg w-[480px] max-h-[85vh] flex flex-col overflow-hidden"
        style={{ boxShadow: '0 0 20px rgba(0, 255, 65, 0.15)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 divider-dashed">
          <div className="flex items-center gap-2.5">
            <span className="text-term-green font-mono glow-sm">◷</span>
            <h2 className="text-sm font-bold text-term-green font-mono tracking-wider">REMOVE BY DATE</h2>
            {excludedDates.length > 0 && (
              <span className="px-2 py-0.5 rounded bg-red-500/10 text-term-red text-[10px] font-bold font-mono">
                {excludedDates.length}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded hover:bg-term-border/40 text-term-green-muted hover:text-term-green btn-press font-mono"
            aria-label="Close"
          >
            [×]
          </button>
        </div>

        {/* Calendar */}
        <div className="px-5 py-4">
          {/* Month navigation */}
          <div className="flex items-center justify-between mb-3">
            <button
              onClick={prevMonth}
              className="w-7 h-7 flex items-center justify-center rounded hover:bg-term-border/40 text-term-green-muted hover:text-term-green btn-press font-mono"
              aria-label="Previous month"
            >
              {'<'}
            </button>
            <span className="text-sm font-bold text-term-green font-mono tracking-wider glow-sm">
              {MONTHS[currentMonth].toUpperCase()} {currentYear}
            </span>
            <button
              onClick={nextMonth}
              className="w-7 h-7 flex items-center justify-center rounded hover:bg-term-border/40 text-term-green-muted hover:text-term-green btn-press font-mono"
              aria-label="Next month"
            >
              {'>'}
            </button>
          </div>

          {/* Day headers */}
          <div className="grid grid-cols-7 gap-1 mb-1">
            {DAYS_SHORT.map(d => (
              <div key={d} className="text-center text-[10px] text-term-green-muted font-mono py-1">
                {d}
              </div>
            ))}
          </div>

          {/* Calendar grid */}
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: firstDay }, (_, i) => (
              <div key={`empty-${i}`} className="w-full aspect-square" />
            ))}
            {Array.from({ length: daysInMonth }, (_, i) => {
              const day = i + 1;
              const dateStr = formatDate(currentYear, currentMonth, day);
              const excluded = isExcluded(dateStr);
              const isRangeStartDate = rangeStart === dateStr;

              return (
                <button
                  key={day}
                  onClick={() => handleSingleSelect(day)}
                  onDoubleClick={() => handleDayClick(day)}
                  className={`w-full aspect-square flex items-center justify-center rounded text-xs font-mono btn-press transition-all ${
                    excluded
                      ? 'bg-red-500/20 text-term-red border border-red-500/40 hover:bg-red-500/30'
                      : isRangeStartDate
                        ? 'bg-term-green/10 text-term-green border border-term-green/40'
                        : 'text-term-green-muted hover:bg-term-border/40 hover:text-term-green border border-transparent'
                  }`}
                  title={excluded ? `${dateStr} (excluded)` : dateStr}
                  aria-label={`${dateStr}${excluded ? ' (excluded)' : ''}`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          {rangeStart && (
            <p className="text-xs text-term-green mt-2 text-center animate-fade-in font-mono glow-sm">
              Range start: {rangeStart} — dbl-click end date
            </p>
          )}

          <div className="mt-3 px-2 py-2 rounded bg-term-bg border border-term-border">
            <p className="text-[10px] text-term-green-muted leading-relaxed font-mono">
              <span className="text-term-green">Click</span> toggle single &bull;
              <span className="text-term-green"> Dbl-click</span> two dates for range
            </p>
          </div>
        </div>

        {/* Excluded dates list */}
        {sortedExcluded.length > 0 && (
          <div className="px-5 pb-4 divider-dashed pt-3 max-h-40 overflow-y-auto">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-bold text-term-green-muted font-mono tracking-wider">EXCLUDED</h3>
              <button
                onClick={clearAll}
                className="text-[10px] text-term-red hover:text-red-300 btn-press font-mono"
              >
                [CLEAR ALL]
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {sortedExcluded.map(date => (
                <span
                  key={date}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded bg-red-500/10 text-term-red text-[10px] font-mono border border-red-500/30"
                >
                  {date}
                  <button
                    onClick={() => setExcludedDates(excludedDates.filter(d => d !== date))}
                    className="text-term-red hover:text-red-200 ml-0.5"
                    aria-label={`Remove ${date}`}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between px-5 py-3 divider-dashed bg-term-bg/30">
          <span className="text-xs text-term-green-muted font-mono">
            {excludedDates.length} date{excludedDates.length !== 1 ? 's' : ''} excluded
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded btn-primary text-sm btn-press transition-all font-mono"
          >
            DONE
          </button>
        </div>
      </div>
    </div>
  );
}
