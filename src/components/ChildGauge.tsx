import { View, Text, StyleSheet } from 'react-native';
import type { Child } from '../context/store';

interface Props {
  child: Child;
}

export function ChildGauge({ child }: Props) {
  const barWidth = `${Math.min(100, (child.speed / 80) * 100)}%`;
  const isDriving = child.speed > 5;

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        {/* Avatar */}
        <View style={[styles.avatar, { backgroundColor: child.color }]}>
          <Text style={styles.initials}>{child.initials}</Text>
        </View>

        <View style={styles.info}>
          <Text style={styles.name}>{child.name}</Text>
          <Text style={[styles.status, { color: isDriving ? '#22c55e' : '#9ca3af' }]}>
            {isDriving ? '🚗 Driving' : '📍 Parked'}
          </Text>
        </View>

        <View style={styles.speedBox}>
          <Text style={styles.speedNum}>{Math.round(child.speed)}</Text>
          <Text style={styles.speedUnit}>mph</Text>
        </View>
      </View>

      {/* Speed bar */}
      <View style={styles.barTrack}>
        <View
          style={[
            styles.barFill,
            {
              width: barWidth as any,
              backgroundColor: isDriving ? '#22c55e' : '#d1d5db',
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#f3f4f6',
    padding: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  initials: { color: '#fff', fontSize: 12, fontWeight: '800' },
  info: { flex: 1 },
  name: { fontSize: 13, fontWeight: '800', color: '#111827' },
  status: { fontSize: 10, fontWeight: '600', marginTop: 1 },
  speedBox: { alignItems: 'flex-end' },
  speedNum: { fontSize: 24, fontWeight: '900', color: '#111827' },
  speedUnit: {
    fontSize: 9,
    color: '#9ca3af',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  barTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: '#f3f4f6',
    overflow: 'hidden',
  },
  barFill: { height: '100%', borderRadius: 3, transition: 'width 0.6s' as any },
});
