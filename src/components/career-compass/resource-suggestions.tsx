'use client';

import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { BookOpen, Link as LinkIcon } from 'lucide-react';
import { getResourceSuggestions } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';

interface ResourceSuggestionsProps {
  roadmap: string;
}

export function ResourceSuggestions({ roadmap }: ResourceSuggestionsProps) {
  const [resources, setResources] = useState<string[]>([]);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const handleGenerate = () => {
    startTransition(async () => {
      try {
        const result = await getResourceSuggestions({ skillRoadmap: roadmap });
        setResources(result);
      } catch (error) {
        toast({
          variant: 'destructive',
          title: 'Error generating resources',
          description: error instanceof Error ? error.message : 'An unknown error occurred.',
        });
      }
    });
  };

  if (resources.length === 0 && !isPending) {
    return (
      <div className="mt-6 text-center">
        <Button onClick={handleGenerate} disabled={isPending}>
          <BookOpen className="mr-2 h-4 w-4" />
          Suggest Learning Resources
        </Button>
      </div>
    );
  }

  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle className="flex items-center text-xl">
          <BookOpen className="mr-3 h-6 w-6 text-primary" />
          Recommended Resources
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isPending ? (
          <div className="space-y-2">
            {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-8 w-full" />)}
          </div>
        ) : (
          <ul className="space-y-2">
            {resources.map((resource, index) => (
              <li key={index}>
                <a
                  href={resource.startsWith('http') ? resource : `https://${resource}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center text-sm text-primary hover:underline"
                >
                  <LinkIcon className="mr-2 h-4 w-4 text-muted-foreground group-hover:text-primary" />
                  {resource}
                </a>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
