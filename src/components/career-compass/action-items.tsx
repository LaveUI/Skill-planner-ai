'use client';

import { useState } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ClipboardCheck } from 'lucide-react';

interface ActionItemsProps {
  items: string[];
}

export function ActionItems({ items }: ActionItemsProps) {
  const [completedItems, setCompletedItems] = useState<Set<number>>(new Set());

  const handleCheckboxChange = (index: number) => {
    setCompletedItems(prev => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  };

  if (!items || items.length === 0) {
    return null;
  }

  return (
    <Card className="bg-background/50 mt-4">
      <CardHeader>
        <CardTitle className="flex items-center text-lg">
          <ClipboardCheck className="mr-2 h-5 w-5 text-primary" />
          Action Items
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-3">
          {items.map((item, index) => (
            <li key={index} className="flex items-start space-x-3">
              <Checkbox
                id={`action-item-${index}`}
                className="mt-1"
                onCheckedChange={() => handleCheckboxChange(index)}
                checked={completedItems.has(index)}
              />
              <label
                htmlFor={`action-item-${index}`}
                className={`text-sm ${completedItems.has(index) ? 'text-muted-foreground line-through' : 'text-foreground'}`}
              >
                {item}
              </label>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
