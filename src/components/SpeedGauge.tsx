import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';

interface Props {
  speed: number;
  size?: number;
  maxSpeed?: number;
}

export function SpeedGauge({ speed, size = 160, maxSpeed = 80 }: Props) {
  const radius = size * 0.4;
  const strokeWidth = size * 0.085;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(speed / maxSpeed, 1);
  const dashArray = `${progress * circumference} ${circumference}`;

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size} style={styles.svg}>
        <Defs>
          <LinearGradient id="arcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <Stop offset="0%" stopColor="#4ade80" />
            <Stop offset="100%" stopColor="#22c55e" />
          </LinearGradient>
        </Defs>
        {/* Track */}
        <Circle
          cx={cx} cy={cy} r={radius}
          stroke="#f3f4f6"
          strokeWidth={strokeWidth}
          fill="none"
          rotation={-90}
          originX={cx}
          originY={cy}
        />
        {/* Progress arc */}
        <Circle
          cx={cx} cy={cy} r={radius}
          stroke="url(#arcGrad)"
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={dashArray}
          strokeLinecap="round"
          rotation={-90}
          originX={cx}
          originY={cy}
        />
      </Svg>
      <View style={styles.center}>
        <Text style={[styles.number, { fontSize: size * 0.22 }]}>
          {Math.round(speed)}
        </Text>
        <Text style={[styles.unit, { fontSize: size * 0.07 }]}>MPH</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center' },
  svg: { position: 'absolute' },
  center: { alignItems: 'center', justifyContent: 'center' },
  number: { fontWeight: '900', color: '#111827', letterSpacing: -1 },
  unit: {
    fontWeight: '700',
    color: '#9ca3af',
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginTop: 2,
  },
});
