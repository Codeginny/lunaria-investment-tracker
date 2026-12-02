import Svg, { Path, Rect, Defs, LinearGradient, Stop } from 'react-native-svg';
import { colors } from '../theme';

// Isotipo simplificado: media luna + barras ascendentes + flecha azul.
export default function Logo({ size = 40 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Defs>
        <LinearGradient id="luna" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={colors.lime} />
          <Stop offset="1" stopColor={colors.emerald} />
        </LinearGradient>
      </Defs>
      <Path
        d="M40 8a26 26 0 1 0 16 46A22 22 0 1 1 40 8z"
        fill="url(#luna)"
      />
      <Rect x="30" y="40" width="5" height="10" rx="1.5" fill={colors.lime} />
      <Rect x="38" y="33" width="5" height="17" rx="1.5" fill={colors.lime} />
      <Rect x="46" y="25" width="5" height="25" rx="1.5" fill={colors.lime} />
      <Path d="M24 40 L40 26 L46 30 L58 14" stroke={colors.blue} strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M51 13 L59 12 L58 20 Z" fill={colors.blue} />
    </Svg>
  );
}
