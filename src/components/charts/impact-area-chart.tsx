"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function ImpactAreaChart({ data }: { data: { label: string; kg: number }[] }) {
  return (
    <div className="h-64 w-full" role="img" aria-label={`Food saved per month in kg: ${data.map((d) => `${d.label} ${d.kg}`).join(", ")}`}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
          <defs>
            <linearGradient id="impactFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.35} />
              <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
          <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} />
          <YAxis tickLine={false} axisLine={false} fontSize={12} unit=" kg" width={64} />
          <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid var(--border)", background: "var(--card)" }} formatter={(v) => [`${v} kg`, "Food saved"]} />
          <Area type="monotone" dataKey="kg" stroke="var(--primary)" strokeWidth={3} fill="url(#impactFill)" dot={{ r: 4, fill: "var(--primary)" }} animationDuration={1400} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
