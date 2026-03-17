import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Plus, Calendar as CalendarIcon } from 'lucide-react';
import { Card } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Badge } from '@/app/components/ui/badge';
import { useAppStore } from '@/app/hooks/useAppStore';

interface CalendarEvent {
  eventId: string;
  eventType: 'meeting' | 'task';
  title: string;
  startDate: string;
  category?: string;
  teamId?: string;
}

interface CalendarViewProps {
  onEventClick?: (event: CalendarEvent) => void;
}

export function CalendarView({ onEventClick }: CalendarViewProps) {
  const { meetings, tasks, reads } = useAppStore('meetings', 'tasks', 'teams');
  const [currentDate, setCurrentDate] = useState(new Date());

  // Build calendar events from store data
  const events = useMemo(() => {
    const meetingEvents: CalendarEvent[] = meetings.map(m => ({
      eventId: m.meetingId,
      eventType: 'meeting' as const,
      title: m.title,
      startDate: m.meetingDate,
      category: m.type,
      teamId: m.teamId,
    }));
    const taskEvents: CalendarEvent[] = tasks.filter(t => t.dueDate).map(t => ({
      eventId: t.taskId,
      eventType: 'task' as const,
      title: t.title,
      startDate: t.dueDate,
      teamId: t.teamId,
    }));
    return [...meetingEvents, ...taskEvents];
  }, [meetings, tasks]);

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const getEventsForDay = (day: number) => {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    const dateString = date.toISOString().split('T')[0];
    
    return events.filter(event => {
      if (!event.startDate) return false;
      const eventDate = new Date(event.startDate).toISOString().split('T')[0];
      return eventDate === dateString;
    });
  };

  const getEventColor = (event: CalendarEvent) => {
    if (event.eventType === 'meeting') {
      switch (event.category) {
        case 'Monthly': return 'bg-blue-100 text-blue-800 border-blue-300';
        case 'Weekly': return 'bg-green-100 text-green-800 border-green-300';
        case 'Quarterly': return 'bg-purple-100 text-purple-800 border-purple-300';
        default: return 'bg-orange-100 text-orange-800 border-orange-300';
      }
    } else {
      // Task
      return 'bg-amber-100 text-amber-800 border-amber-300';
    }
  };

  const renderCalendarHeader = () => {
    const monthYear = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    return (
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <h2 className="text-2xl font-bold text-gray-900">{monthYear}</h2>
          <Button variant="outline" size="sm" onClick={goToToday}>
            Today
          </Button>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={previousMonth}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" onClick={nextMonth}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    );
  };

  const renderCalendarGrid = () => {
    const daysInMonth = getDaysInMonth(currentDate);
    const firstDay = getFirstDayOfMonth(currentDate);
    const days = [];
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    // Day headers
    for (let i = 0; i < 7; i++) {
      days.push(
        <div key={`header-${i}`} className="text-center font-semibold text-gray-600 py-2">
          {dayNames[i]}
        </div>
      );
    }

    // Empty cells before first day
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="min-h-32 border border-gray-200 bg-gray-50"></div>);
    }

    // Calendar days
    for (let day = 1; day <= daysInMonth; day++) {
      const dayEvents = getEventsForDay(day);
      const isToday = 
        day === new Date().getDate() &&
        currentDate.getMonth() === new Date().getMonth() &&
        currentDate.getFullYear() === new Date().getFullYear();

      days.push(
        <div
          key={`day-${day}`}
          className={`min-h-32 border border-gray-200 p-2 ${isToday ? 'bg-blue-50 border-blue-300' : 'bg-white'} hover:bg-gray-50 transition-colors`}
        >
          <div className="flex justify-between items-start mb-1">
            <span className={`text-sm font-semibold ${isToday ? 'text-blue-600' : 'text-gray-700'}`}>
              {day}
            </span>
            {isToday && (
              <Badge className="bg-blue-600 text-white text-xs">Today</Badge>
            )}
          </div>
          
          <div className="space-y-1 overflow-y-auto max-h-24">
            {dayEvents.slice(0, 3).map((event, idx) => {
              const teamColor = event.eventType === 'task' && event.teamId ? reads.getTeamColor(event.teamId) : null;
              const borderStyle = teamColor ? { borderLeftWidth: '3px', borderLeftColor: teamColor } : {};
              
              return (
                <div
                  key={idx}
                  className={`text-xs p-1 rounded border cursor-pointer hover:shadow-sm transition-shadow ${getEventColor(event)}`}
                  style={borderStyle}
                  onClick={() => onEventClick?.(event)}
                  title={event.title}
                >
                  <div className="flex items-center gap-1">
                    {event.eventType === 'meeting' ? (
                      <CalendarIcon className="h-3 w-3 flex-shrink-0" />
                    ) : (
                      teamColor ? (
                        <div className="h-2 w-2 rounded-full flex-shrink-0" style={{ backgroundColor: teamColor }}></div>
                      ) : (
                        <div className="h-2 w-2 rounded-full bg-current flex-shrink-0"></div>
                      )
                    )}
                    <span className="truncate">{event.title}</span>
                  </div>
                </div>
              );
            })}
            {dayEvents.length > 3 && (
              <div className="text-xs text-gray-500 pl-1">
                +{dayEvents.length - 3} more
              </div>
            )}
          </div>
        </div>
      );
    }

    return days;
  };

  return (
    <div>
      {renderCalendarHeader()}
      
      {/* Legend */}
      <div className="flex flex-wrap gap-4 mb-4">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-blue-100 border border-blue-300"></div>
          <span className="text-sm text-gray-600">Monthly</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-green-100 border border-green-300"></div>
          <span className="text-sm text-gray-600">Weekly</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-purple-100 border border-purple-300"></div>
          <span className="text-sm text-gray-600">Quarterly</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-orange-100 border border-orange-300"></div>
          <span className="text-sm text-gray-600">Ad Hoc</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-amber-100 border border-amber-300"></div>
          <span className="text-sm text-gray-600">Tasks</span>
        </div>
      </div>

      {/* Calendar Grid */}
      <Card className="p-0 overflow-hidden">
        <div className="grid grid-cols-7">
          {renderCalendarGrid()}
        </div>
      </Card>

      {/* Event Count Summary */}
      <div className="mt-4 text-sm text-gray-600 text-center">
        {events.length} events in {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
      </div>
    </div>
  );
}