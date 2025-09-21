'use client';

import { useState, useEffect } from 'react';
import { add, format, startOfWeek, addWeeks, startOfDay } from 'date-fns';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { RoadmapStep } from '@/lib/types';
import { Checkbox } from '../ui/checkbox';

interface RoadmapCalendarProps {
  roadmap: RoadmapStep[];
}

export function RoadmapCalendar({ roadmap }: RoadmapCalendarProps) {
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  useEffect(() => {
    // Set start date to the beginning of the current week, only on client
    setStartDate(startOfWeek(new Date(), { weekStartsOn: 1 }));
  }, []);

  if (!startDate) {
    return null; // or a loading indicator
  }

  const events = roadmap.flatMap((step, weekIndex) => {
    const weekStart = addWeeks(startDate, weekIndex);
    return step.actionItems.map((item, itemIndex) => {
      // Distribute items across the week, for example
      const eventDate = add(weekStart, { days: itemIndex * 2 });
      return {
        date: startOfDay(eventDate),
        title: step.title,
        task: item,
      };
    });
  });

  const selectedDayEvents = selectedDate
    ? events.filter(
        (event) => event.date.toDateString() === selectedDate.toDateString()
      )
    : [];

  const modifiers = {
    event: events.map(event => event.date),
  };

  const modifiersStyles = {
    event: {
      fontWeight: 'bold',
      textDecoration: 'underline',
      textDecorationColor: 'hsl(var(--primary))',
    },
  };

  return (
    <div className="grid md:grid-cols-2 gap-6 items-start">
      <Calendar
        mode="single"
        selected={selectedDate || undefined}
        onSelect={setSelectedDate}
        modifiers={modifiers}
        modifiersStyles={modifiersStyles}
        className="rounded-md border"
      />
      <Card>
        <CardHeader>
          <CardTitle>
            Tasks for {selectedDate ? format(selectedDate, 'PPP') : 'selected day'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {selectedDayEvents.length > 0 ? (
            <ul className="space-y-4">
              {selectedDayEvents.map((event, index) => (
                <li key={index}>
                  <p className="font-semibold text-primary">{event.title}</p>
                   <div className="flex items-start space-x-3 mt-1">
                     <Checkbox id={`cal-task-${index}`} className="mt-1" />
                     <label htmlFor={`cal-task-${index}`} className="text-sm text-foreground">
                      {event.task}
                     </label>
                   </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground">
              {selectedDate ? 'No tasks for this day.' : 'Select a day to see tasks.'}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
