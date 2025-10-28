import React from 'react';

interface PageHeaderProps {
  title: string;
  description?: string;
  children?: React.ReactNode; // For action buttons
}

export function PageHeader({ title, description, children }: PageHeaderProps) {
  return (
    // CHANGED: Added responsive flexbox classes.
    // It will be a vertical column on small screens (`flex-col`)
    // and a horizontal row on medium screens and up (`md:flex-row`).
    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
      <div>
        <h2 className="text-2xl md:text-3xl font-bold tracking-tight">{title}</h2>
        {description && <p className="text-muted-foreground mt-1">{description}</p>}
      </div>
      {children && <div className="flex items-center space-x-2">{children}</div>}
    </div>
  );
}