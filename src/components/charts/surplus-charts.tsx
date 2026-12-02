"use client";

import { Bar, BarChart, CartesianGrid, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const tooltipStyle = { borderRadius: 12, border: "1px solid var(--border)", background: "var(--card)" };

export function SurplusTrendChart({ data }: { data: { label: string; meals: number }[] }) {
  const max = Math.max(...data.map((d) => d.meals));
  return (
    <div className="h-56 w-full" role="img" aria-label={`Surplus meals per week: ${data.map((d) => `${d.label} ${d.meals}`).join(", ")}`}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 20, right: 8, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
          <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} />
          <YAxis tickLine={false} axisLine={false} fontSize={12} allowDecimals={false} />
          <Tooltip cursor={{ fill: "var(--mint)" }} contentStyle={tooltipStyle} formatter={(v) => [`${v} meals`, "Surplus"]} />
          <Bar dataKey="meals" radius={[8, 8, 0, 0]} animationDuration={1000} animationBegin={300}>
            {data.map((d) => (
              <Cell key={d.label} fill={d.meals === max && max > 0 ? "var(--primary)" : "#86efac"} />
            ))}
            <LabelList dataKey="meals" position="top" fontSize={12} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function WeekdayChart({ data }: { data: { day: string; avg: number; weekend: boolean }[] }) {
  return (
    <div className="h-48 w-full" role="img" aria-label={`Average meals by weekday: ${data.map((d) => `${d.day} ${d.avg}`).join(", ")}`}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
          <XAxis dataKey="day" tickLine={false} axisLine={false} fontSize={12} />
          <YAxis tickLine={false} axisLine={false} fontSize={12} />
          <Tooltip cursor={{ fill: "var(--mint)" }} contentStyle={tooltipStyle} formatter={(v) => [`${v} meals`, "Average"]} />
          <Bar dataKey="avg" radius={[6, 6, 0, 0]} animationDuration={1000} animationBegin={500}>
            {data.map((d) => (
              <Cell key={d.day} fill={d.weekend ? "var(--primary)" : "#bbf7d0"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
