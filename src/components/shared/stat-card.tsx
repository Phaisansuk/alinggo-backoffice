import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  description?: string;
  prefix?: string;
  suffix?: string;
}

export function StatCard({ title, value, icon: Icon, description, prefix, suffix }: StatCardProps) {
  return (
    // We've added flexbox classes here to control the vertical layout
    <Card className="flex flex-col justify-between h-full">
      {/* This part (the header) is now pushed to the top */}
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>

      {/* This part (the content) is now pushed to the bottom */}
      <CardContent>
        <div className="text-2xl font-bold">
          {prefix && <span className="text-xl font-medium text-muted-foreground mr-1">{prefix}</span>}
          <span>{typeof value === 'number' ? value.toLocaleString() : value}</span>
          {suffix && <span className="text-xl font-medium text-muted-foreground ml-1">{suffix}</span>}
        </div>
        {description && <p className="text-xs text-muted-foreground">{description}</p>}
      </CardContent>
    </Card>
  );
}