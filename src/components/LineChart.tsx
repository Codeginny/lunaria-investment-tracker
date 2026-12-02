import { useId, useState } from 'react';
import { View, LayoutChangeEvent } from 'react-native';
import Svg, { Path, Defs, LinearGradient, Stop, Circle } from 'react-native-svg';

interface Props {
  data: number[];
  color: string;
  height?: number;
}

// Gráfica de línea con área degradada, sin dependencias extra.
export default function LineChart({ data, color, height = 160 }: Props) {
  const [width, setWidth] = useState(0);
  // Id único: en web los degradados comparten espacio de nombres.
  const gid = 'area' + useId().replace(/:/g, '');
  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);

  const pad = 8;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const rango = max - min || 1;
  const x = (i: number) => (i / (data.length - 1)) * width;
  const y = (v: number) => pad + (1 - (v - min) / rango) * (height - pad * 2);

  const linea = data.map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  const area = `${linea} L${width},${height} L0,${height} Z`;
  const ultimo = data[data.length - 1];

  return (
    <View onLayout={onLayout} style={{ height }}>
      {width > 0 && (
        <Svg width={width} height={height}>
          <Defs>
            <LinearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={color} stopOpacity={0.35} />
              <Stop offset="1" stopColor={color} stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Path d={area} fill={`url(#${gid})`} />
          <Path d={linea} stroke={color} strokeWidth={2.5} fill="none" strokeLinejoin="round" />
          <Circle cx={x(data.length - 1) - 4} cy={y(ultimo)} r={4} fill={color} />
        </Svg>
      )}
    </View>
  );
}
