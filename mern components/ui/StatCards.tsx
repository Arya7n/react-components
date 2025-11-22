import React from "react";

type StatCardProps = {
  title: string;
  value: React.ReactNode;
  icon?: React.ReactNode;
  onClick?: () => void;
  className?: string;
};

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, onClick, className }) => (
  <div
    onClick={onClick}
    className={`rounded-lg bg-white  hover:shadow-md transition ${className}`}
  >
    <div className="bg-muted/80 rounded-xl shadow p-4 flex flex-col gap-2">
      <span className="text-gray-500 text-sm">{title}</span>
      <span className="text-2xl font-bold flex items-center gap-2">
        {value}
        {/* {icon && <span className="ml-2">{icon}</span>} */}
      </span>
    </div>
  </div>
);

export default StatCard;