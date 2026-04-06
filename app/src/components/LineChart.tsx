import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Path, Defs, LinearGradient, Stop, Circle } from 'react-native-svg';
import { Colors } from '../constants/theme';

interface LineChartProps {
  data: number[];
  width: number;
  height: number;
  color?: string;
}

function buildSmoothPath(points: { x: number; y: number }[]): string {
  if (points.length < 2) return '';
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const cp1x = prev.x + (curr.x - prev.x) / 3;
    const cp1y = prev.y;
    const cp2x = curr.x - (curr.x - prev.x) / 3;
    const cp2y = curr.y;
    d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${curr.x} ${curr.y}`;
  }
  return d;
}

export function LineChart({ data, width, height, color = Colors.primary }: LineChartProps) {
  if (data.length < 2) return <View style={{ width, height }} />;

  const pad = { top: 8, right: 8, bottom: 8, left: 8 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const minVal = Math.min(...data);
  const maxVal = Math.max(...data);
  const range = maxVal - minVal || 1;

  const points = data.map((v, i) => ({
    x: pad.left + (i / (data.length - 1)) * plotW,
    y: pad.top + (1 - (v - minVal) / range) * plotH,
  }));

  const linePath = buildSmoothPath(points);

  const areaPath =
    linePath +
    ` L ${points[points.length - 1].x} ${height - pad.bottom}` +
    ` L ${points[0].x} ${height - pad.bottom} Z`;

  const lastPt = points[points.length - 1];

  return (
    <Svg width={width} height={height}>
      <Defs>
        <LinearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={color} stopOpacity="0.25" />
          <Stop offset="1" stopColor={color} stopOpacity="0" />
        </LinearGradient>
      </Defs>
      <Path d={areaPath} fill="url(#areaGrad)" />
      <Path d={linePath} stroke={color} strokeWidth={2} fill="none" strokeLinejoin="round" />
      <Circle cx={lastPt.x} cy={lastPt.y} r={4} fill={color} />
      <Circle cx={lastPt.x} cy={lastPt.y} r={8} fill={color} fillOpacity={0.2} />
    </Svg>
  );
}
