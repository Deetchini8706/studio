'use client';

import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { getBmiTooltip, type BmiTooltipOutput } from '@/ai/flows/interactive-graph-tooltip';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  BMI_CATEGORIES,
  TOTAL_SCALE_RANGE,
  getBmiCategory,
  BMI_RANGE_MARKERS,
} from '@/lib/bmi-categories';

type BmiScaleProps = {
  bmi: number;
};

type TooltipState = {
  [key: string]: string;
};

export default function BmiScale({ bmi }: BmiScaleProps) {
  const [tooltipContents, setTooltipContents] = useState<TooltipState>({});
  const [highlightedCategory, setHighlightedCategory] = useState<string | null>(null);

  const activeCategory = useMemo(() => getBmiCategory(bmi), [bmi]);

  useEffect(() => {
    if (activeCategory) {
      setHighlightedCategory(activeCategory.name);
      const timer = setTimeout(() => setHighlightedCategory(null), 1500);
      return () => clearTimeout(timer);
    }
  }, [activeCategory]);
  
  const handleTooltipOpen = async (isOpen: boolean, categoryName: string) => {
    if (isOpen && !tooltipContents[categoryName]) {
      setTooltipContents(prev => ({ ...prev, [categoryName]: 'Loading...' }));
      try {
        const result: BmiTooltipOutput = await getBmiTooltip({ bmiCategory: categoryName });
        setTooltipContents(prev => ({ ...prev, [categoryName]: result.tooltipText }));
      } catch (error) {
        console.error('Error fetching tooltip:', error);
        setTooltipContents(prev => ({ ...prev, [categoryName]: 'Could not load information.' }));
      }
    }
  };

  const scaleMin = 14;
  const markerPosition = ((Math.max(scaleMin, Math.min(bmi, 42)) - scaleMin) / TOTAL_SCALE_RANGE) * 100;

  return (
    <div className="w-full select-none">
      <h3 className="text-lg font-semibold text-center mb-2 text-foreground">
        Your BMI on the Scale
      </h3>
      <div className="relative w-full h-16">
        {/* BMI Marker */}
        <AnimatePresence>
          {bmi > 0 && (
            <motion.div
              className="absolute z-20 top-0 h-full flex flex-col items-center"
              initial={{ left: '-5%' }}
              animate={{ left: `${markerPosition}%` }}
              transition={{ type: 'spring', stiffness: 50, damping: 15 }}
              style={{ transform: 'translateX(-50%)' }}
            >
              <div className="text-sm font-bold bg-card text-foreground px-2 py-1 rounded-md shadow-lg border">
                {bmi.toFixed(1)}
              </div>
              <div
                className="w-0 h-0 border-l-8 border-r-8 border-t-8 border-l-transparent border-r-transparent border-t-card"
                style={{ filter: 'drop-shadow(0 2px 1px rgba(0,0,0,0.1))' }}
              />
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* Scale Bar */}
        <div className="w-full absolute top-10 h-6 rounded-full flex overflow-hidden border-2 border-card shadow-inner">
          <TooltipProvider delayDuration={100}>
            {BMI_CATEGORIES.map((category) => (
              <Tooltip key={category.name} onOpenChange={(isOpen) => handleTooltipOpen(isOpen, category.name)}>
                <TooltipTrigger asChild>
                  <div
                    className={cn(
                      'h-full transition-all duration-500 ease-out',
                      category.color,
                      highlightedCategory === category.name && 'highlight-flash'
                    )}
                    style={{ flexGrow: category.flex }}
                  />
                </TooltipTrigger>
                <TooltipContent>
                  <p className="font-bold">{category.name}</p>
                  <p className="max-w-xs">{tooltipContents[category.name]}</p>
                </TooltipContent>
              </Tooltip>
            ))}
          </TooltipProvider>
        </div>

        {/* Labels and ticks */}
        <div className="absolute top-16 w-full mt-2 h-6">
          {BMI_CATEGORIES.map(category => (
            <div
              key={`${category.name}-label`}
              className="absolute text-center"
              style={{
                left: `${((Math.max(scaleMin, category.range[0]) - scaleMin) / TOTAL_SCALE_RANGE) * 100}%`,
                width: `${(category.flex / TOTAL_SCALE_RANGE) * 100}%`,
              }}
            >
              <span className="text-xs text-muted-foreground hidden sm:inline">{category.name}</span>
            </div>
          ))}

          {BMI_RANGE_MARKERS.map(marker => (
            <div
              key={marker}
              className="absolute top-0 text-center text-xs font-medium text-foreground"
              style={{
                left: `${((marker - scaleMin) / TOTAL_SCALE_RANGE) * 100}%`,
                transform: 'translateX(-50%)',
              }}
            >
              <div className="h-1 w-px bg-border" />
              <span>{marker}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
