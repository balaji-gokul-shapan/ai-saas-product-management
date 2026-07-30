"use client";

import React from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

interface TaskData {
  status: string;
  priority: string;
}

interface TaskPriorityChartProps {
  tasks: TaskData[];
}

export default function TaskPriorityChart({ tasks }: TaskPriorityChartProps) {
  let high = 0;
  let medium = 0;
  let low = 0;

  tasks.forEach((task) => {
    if (task.priority === "high") high++;
    else if (task.priority === "medium") medium++;
    else if (task.priority === "low") low++;
  });

  const data = [
    { name: "High", value: high, color: "#ef4444" },
    { name: "Medium", value: medium, color: "#eab308" },
    { name: "Low", value: low, color: "#22c55e" },
  ].filter(item => item.value > 0); // Only show segments that have data

  // If there's no data, render an empty state
  if (data.length === 0) {
    return (
      <div className="flex h-[300px] w-full items-center justify-center text-muted-foreground mt-8">
        No priorities assigned yet.
      </div>
    );
  }

  return (
    <div className="h-[300px] w-full mt-8">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
          <Pie
            data={data}
            cx="50%"
            cy="45%"
            innerRadius={60}
            outerRadius={90}
            paddingAngle={5}
            dataKey="value"
            stroke="none"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: "hsl(var(--card))",
              borderColor: "hsl(var(--border))",
              borderRadius: "8px",
              color: "hsl(var(--foreground))",
            }}
            itemStyle={{ color: "hsl(var(--foreground))" }}
          />
          <Legend 
            verticalAlign="bottom" 
            height={36} 
            iconType="circle"
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
