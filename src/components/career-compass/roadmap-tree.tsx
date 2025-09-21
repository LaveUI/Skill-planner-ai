'use client';

import { ChevronRight } from 'lucide-react';

interface RoadmapTreeProps {
  treeData: string;
}

export function RoadmapTree({ treeData }: RoadmapTreeProps) {
  // Parsing logic: handles both bullet points and arrows
  const nodes = treeData
    .trim()
    .replace(/^- /gm, '') // Remove bullet points
    .split(/\s*->\s*|\n/); // Split by arrows or newlines

  return (
    <div className="mt-4 overflow-x-auto pb-4">
      <div className="flex items-center space-x-2 md:space-x-4">
        {nodes.map((node, index) => {
          const trimmedNode = node.trim();
          if (!trimmedNode) return null;

          return (
            <div key={index} className="flex items-center">
              <div className="bg-secondary text-secondary-foreground rounded-lg px-3 py-2 text-sm shadow-sm whitespace-nowrap">
                {trimmedNode}
              </div>
              {index < nodes.length - 1 && (
                <ChevronRight className="h-6 w-6 text-muted-foreground shrink-0" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
