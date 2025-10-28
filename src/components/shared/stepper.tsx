"use client"

import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

interface Step {
  id: string;
  name: string;
  status: 'complete' | 'current' | 'upcoming';
}

interface StepperProps {
  steps: Step[];
}

export function Stepper({ steps }: StepperProps) {
  return (
    <nav aria-label="Progress">
      <ol role="list" className="flex items-start pt-4">
        {steps.map((step, stepIdx) => (
          <li key={step.name} className="relative flex-1 text-center">
            {/* --- CORRECTED LINE LOGIC --- */}
            {/* The line's color is now determined by the status of the PREVIOUS step. */}
            {stepIdx > 0 && (
              <div className="absolute left-0 top-4 -ml-[calc(50%-1rem)] w-full h-0.5" aria-hidden="true">
                <div
                  className={cn(
                    "h-full w-full",
                    steps[stepIdx - 1].status === 'complete' ? 'bg-primary' : 'bg-gray-200 dark:bg-gray-700'
                  )}
                />
              </div>
            )}
            
            {/* Container for the icon and the text label */}
            <div className="relative flex flex-col items-center">
              {/* Icon Circle/Check */}
              <div
                className={cn(
                  "relative z-10 flex h-8 w-8 items-center justify-center rounded-full",
                  step.status === 'complete' ? 'bg-primary' : 'border-2 bg-background',
                  step.status === 'current' ? 'border-primary' : 'border-gray-300 dark:border-gray-600',
                )}
              >
                {step.status === 'complete' ? (
                  <Check className="h-5 w-5 text-primary-foreground" aria-hidden="true" />
                ) : (
                  <span className={cn("h-2.5 w-2.5 rounded-full bg-transparent", step.status === 'current' ? 'bg-primary' : '')} aria-hidden="true" />
                )}
              </div>

              {/* Text Label */}
              <div className="mt-2">
                  <p className={cn(
                      "text-xs font-medium px-1",
                      step.status === 'current' && 'text-primary',
                      step.status === 'complete' ? 'text-foreground' : 'text-muted-foreground'
                  )}>
                      {step.name}
                  </p>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </nav>
  )
}