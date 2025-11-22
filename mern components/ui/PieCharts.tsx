"use client";
import React from "react";
import {
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

type PieData = { name: string; value: number; count_value: number }[];
type UserIntentData = {
  wants_to_rent_car: number;
  wants_to_list_car: number;
  wants_to_deliver_package: number;
  wants_to_send_package: number;
};

type Props = {
  count: UserIntentData;
  percentage?: UserIntentData;
};

const COLORS = ["#4F46E5", "#F97316", "#6eb784", "#8884D8"];

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length > 0) {
    const { name, value, payload: data } = payload[0];
    return (
      <div className="bg-white border shadow-md rounded px-3 py-2 text-sm text-gray-800">
        <div><strong>{name}</strong></div>
        <div>Count: {data.count_value}</div>
      </div>
    );
  }
  return null;
};

const PieChart: React.FC<Props> = ({ count, percentage }) => {
  const pieData: PieData = [
    {
      name: "Rent Car",
      value: percentage?.wants_to_rent_car || 0,
      count_value: count?.wants_to_rent_car || 0,
    },
    {
      name: "List Car",
      value: percentage?.wants_to_list_car || 0,
      count_value: count?.wants_to_list_car || 0,
    },
    {
      name: "Deliver Package",
      value: percentage?.wants_to_deliver_package || 0,
      count_value: count?.wants_to_deliver_package || 0,
    },
    {
      name: "Send Package",
      value: percentage?.wants_to_send_package || 0,
      count_value: count?.wants_to_send_package || 0,
    },
  ];

  const filteredData = pieData.filter((item) => item.value > 0);
  const isEmpty = filteredData.length === 0;

  const fallbackData = [{ name: "Empty", value: 100 }];

  return (
    <div className="h-72 w-full flex justify-center items-center bg-gray-300 rounded-lg relative">
      <ResponsiveContainer>
        <RechartsPieChart>
          <Pie
            data={isEmpty ? fallbackData : filteredData}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={100}
            fontSize={14}
            fill="#8884D8"
            label={!isEmpty ? ({ name, value }) => `${name}: ${value}%` : undefined}
          >
            {(isEmpty ? fallbackData : filteredData).map((_, idx) => (
              <Cell
                key={`cell-${idx}`}
                fill={isEmpty ? "#E5E7EB" : COLORS[idx % COLORS.length]}
              />
            ))}
          </Pie>
          {!isEmpty && <Tooltip content={<CustomTooltip />} />}
        </RechartsPieChart>
      </ResponsiveContainer>

      {/* Display "0%" in center when no data */}
      {isEmpty && (
        <div className="absolute text-center text-gray-700 font-semibold text-lg">
          0%
        </div>
      )}
    </div>
  );
};

export default PieChart;
