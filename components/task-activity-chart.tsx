"use client";

import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

interface TaskData {
  status: string;
  priority: string;
}

interface TaskActivityChartProps {
  tasks: TaskData[];
}

const statusMap: Record<string, string> = {
  todo: "To Do",
  "in-progress": "In Progress",
  review: "Review",
  done: "Done",
};

export default function TaskActivityChart({ tasks }: TaskActivityChartProps) {
  // Process tasks into chart data
  const dataMap = {
    todo: { name: "To Do", high: 0, medium: 0, low: 0 },
    "in-progress": { name: "In Progress", high: 0, medium: 0, low: 0 },
    review: { name: "Review", high: 0, medium: 0, low: 0 },
    done: { name: "Done", high: 0, medium: 0, low: 0 },
  };

  tasks.forEach((task) => {
    const status = task.status as keyof typeof dataMap;
    const priority = task.priority as "high" | "medium" | "low";
    
    if (dataMap[status] && (priority === "high" || priority === "medium" || priority === "low")) {
      dataMap[status][priority] += 1;
    }
  });

  const chartData = Object.values(dataMap);

  return (
    <div className="h-[300px] w-full mt-8">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          margin={{
            top: 20,
            right: 30,
            left: 0,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" opacity={0.2} vertical={false} />
          <XAxis 
            dataKey="name" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: 'currentColor', opacity: 0.7 }}
            dy={10}
          />
          <YAxis 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: 'currentColor', opacity: 0.7 }}
          />
          <Tooltip 
            cursor={{ fill: 'rgba(255, 255, 255, 0.1)' }}
            contentStyle={{ 
              backgroundColor: 'hsl(var(--card))', 
              borderColor: 'hsl(var(--border))',
              borderRadius: '8px',
              color: 'hsl(var(--foreground))'
            }}
          />
          <Legend wrapperStyle={{ paddingTop: '20px' }} />
          <Bar dataKey="high" name="High Priority" stackId="a" fill="#ef4444" radius={[0, 0, 4, 4]} />
          <Bar dataKey="medium" name="Medium Priority" stackId="a" fill="#eab308" />
          <Bar dataKey="low" name="Low Priority" stackId="a" fill="#22c55e" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
