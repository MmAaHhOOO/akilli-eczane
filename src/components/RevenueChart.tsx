import React, { useState } from 'react';
import { formatCurrency } from '../i18n';

export interface ChartDataPoint {
  label: string;
  revenue: number;
  profit: number;
}

interface RevenueChartProps {
  data: ChartDataPoint[];
  revenueLabel: string;
  profitLabel: string;
}

export const RevenueChart: React.FC<RevenueChartProps> = ({
  data,
  revenueLabel,
  profitLabel,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const maxValue = Math.max(
    100,
    ...data.map((d) => Math.max(d.revenue, d.profit))
  );

  const chartHeight = 220;
  const chartWidth = Math.max(520, data.length * 64);
  const padTop = 18;
  const padBottom = 34;
  const padLeft = 10;
  const padRight = 10;
  const plotHeight = chartHeight - padTop - padBottom;
  const slotWidth = (chartWidth - padLeft - padRight) / Math.max(1, data.length);
  const barWidth = Math.min(20, Math.max(10, slotWidth * 0.28));

  const gridLines = [0, 0.25, 0.5, 0.75, 1];

  return (
    <div className="w-full">
      {/* Legend */}
      <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
        <div className="flex items-center gap-5 text-xs font-medium text-slate-600">
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-xs bg-emerald-600" />
            <span>{revenueLabel}</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-xs bg-emerald-300" />
            <span>{profitLabel}</span>
          </span>
        </div>

        {hoveredIdx !== null && data[hoveredIdx] && (
          <div className="text-xs font-mono tabular-nums text-slate-700 flex items-center gap-3">
            <span className="font-semibold text-slate-900">{data[hoveredIdx].label}</span>
            <span className="text-emerald-700">
              {revenueLabel}: {formatCurrency(data[hoveredIdx].revenue)}
            </span>
            <span className="text-slate-500">
              {profitLabel}: {formatCurrency(data[hoveredIdx].profit)}
            </span>
          </div>
        )}
      </div>

      {/* SVG Chart */}
      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          className="w-full min-w-[460px] h-[220px] select-none"
          role="img"
          aria-label={revenueLabel}
        >
          {/* Horizontal grid lines */}
          {gridLines.map((ratio) => {
            const y = padTop + plotHeight * (1 - ratio);
            return (
              <line
                key={ratio}
                x1={padLeft}
                x2={chartWidth - padRight}
                y1={y}
                y2={y}
                stroke="#E2E8F0"
                strokeDasharray={ratio === 0 ? undefined : '3 3'}
                strokeWidth={1}
              />
            );
          })}

          {/* Grouped Bars */}
          {data.map((point, idx) => {
            const centerX = padLeft + idx * slotWidth + slotWidth / 2;
            const revHeight = (Math.max(0, point.revenue) / maxValue) * plotHeight;
            const profHeight = (Math.max(0, point.profit) / maxValue) * plotHeight;
            const revY = padTop + plotHeight - revHeight;
            const profY = padTop + plotHeight - profHeight;
            const isHovered = hoveredIdx === idx;

            return (
              <g
                key={point.label}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="cursor-pointer"
              >
                {isHovered && (
                  <rect
                    x={centerX - slotWidth / 2 + 2}
                    y={padTop - 4}
                    width={slotWidth - 4}
                    height={plotHeight + 8}
                    rx={6}
                    fill="#F1F5F9"
                  />
                )}

                {/* Revenue bar */}
                <rect
                  x={centerX - barWidth - 2}
                  y={revY}
                  width={barWidth}
                  height={Math.max(2, revHeight)}
                  rx={3}
                  fill={isHovered ? '#047857' : '#059669'}
                />

                {/* Profit bar */}
                <rect
                  x={centerX + 2}
                  y={profY}
                  width={barWidth}
                  height={Math.max(2, profHeight)}
                  rx={3}
                  fill={isHovered ? '#34D399' : '#6EE7B7'}
                />

                {/* X-axis label */}
                <text
                  x={centerX}
                  y={chartHeight - 10}
                  textAnchor="middle"
                  fontSize="11"
                  fill={isHovered ? '#0F172A' : '#64748B'}
                  fontWeight={isHovered ? '600' : '400'}
                >
                  {point.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
