"use client";

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

interface Props {
  data: { label: string; donations: number; meals: number }[];
}

export function AdminWeeklyChart({ data }: Props) {
  return (
    <div
      className="h-64 w-full"
      role="img"
      aria-label={`Donations listed per week: ${data.map((d) => `week of ${d.label}, ${d.donations} donations, ${d.meals} meals`).join("; ")}`}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
          <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} />
          <YAxis tickLine={false} axisLine={false} fontSize={12} allowDecimals={false} />
          <Tooltip cursor={{ fill: "var(--muted)" }} contentStyle={{ borderRadius: 12, border: "1px solid var(--border)", background: "var(--card)", color: "var(--card-foreground)" }} />
          <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="donations" name="Donations" fill="var(--primary)" radius={[6, 6, 0, 0]} maxBarSize={28} animationDuration={900} />
          <Bar dataKey="meals" name="Meals" fill="var(--lime)" radius={[6, 6, 0, 0]} maxBarSize={28} animationDuration={900} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
