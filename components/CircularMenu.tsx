import React, { useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Sector } from 'recharts';
import { Action } from '../types';
import { getActionColor } from '../utils/colorUtils';

interface CircularMenuProps {
  goal: string;
  actions: Action[];
  onSliceClick: (action: Action) => void;
  completedActionIds: string[];
}

const renderActiveShape = (props: any) => {
  const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill } = props;
  return (
    <g>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius}
        outerRadius={outerRadius + 6}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
        style={{ filter: 'drop-shadow(0px 4px 6px rgba(0,0,0,0.1))' }}
      />
    </g>
  );
};

const RADIAN = Math.PI / 180;
const CustomizedLabel = React.memo(({ cx, cy, midAngle, outerRadius, name, percent }: any) => {
  if (percent < 0.05 || !name) {
    return null; 
  }

  const radius = outerRadius * 0.75; // A bit further out for more space
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  // Simple word wrapping
  const words = name.split(' ');
  const lines: string[] = [];
  if (words.length > 0) {
    let currentLine = words[0];
    for (let i = 1; i < words.length; i++) {
      // Break lines at around 12 characters
      if ((currentLine + ' ' + words[i]).length > 12 && currentLine.length > 0) {
        lines.push(currentLine);
        currentLine = words[i];
      } else {
        currentLine += ' ' + words[i];
      }
    }
    lines.push(currentLine);
  }

  return (
    <text
      x={x}
      y={y}
      fill="#57534E"
      textAnchor="middle"
      dominantBaseline="central"
      className="text-xs sm:text-sm font-semibold pointer-events-none"
    >
      {lines.map((line, index) => (
          <tspan x={x} dy={index === 0 ? 0 : '1.2em'} key={index}>{line}</tspan>
      ))}
    </text>
  );
});

// FIX: Cast Pie to `any` to handle type mismatch issues with the recharts library,
// specifically for properties like `activeIndex`.
const AnyPie = Pie as any;

export const CircularMenu: React.FC<CircularMenuProps> = ({ goal, actions, onSliceClick, completedActionIds }) => {
  const [activeIndex, setActiveIndex] = useState<number | undefined>(undefined);

  const onPieEnter = (_: any, index: number) => {
    setActiveIndex(index);
  };
  
  const onPieLeave = () => {
      setActiveIndex(undefined);
  }

  return (
    <div style={{ width: '100%', height: 400 }} className="relative">
       <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="text-center max-w-[150px]">
          <p className="text-lg font-bold text-text break-words">{goal}</p>
        </div>
      </div>
      <ResponsiveContainer>
        <PieChart>
          <AnyPie
            data={actions}
            cx="50%"
            cy="50%"
            innerRadius={90}
            outerRadius={150}
            fill="#8884d8"
            paddingAngle={5}
            dataKey="size"
            onMouseEnter={onPieEnter}
            onMouseLeave={onPieLeave}
            onClick={(_: any, index: number) => onSliceClick(actions[index])}
            activeIndex={activeIndex}
            activeShape={renderActiveShape}
            labelLine={false}
            label={<CustomizedLabel />}
            className="cursor-pointer"
          >
            {actions.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={getActionColor(entry, completedActionIds.includes(entry.id))} />
            ))}
          </AnyPie>
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};