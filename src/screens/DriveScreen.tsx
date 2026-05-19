import { useEffect, useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, SafeAreaView,
} from 'react-native';
import { useStore } from '../context/store';
import { useSpeed } from '../hooks/useSpeed';
import { SpeedGauge } from '../components/SpeedGauge';
import { ChildGauge } from '../components/ChildGauge';

// Simulate child speeds (replace with real child device data in production)
const CHILD_PATTERNS: Record<string, number[]> = {
  emma:  [22, 28, 35, 40, 45, 48, 44, 39, 33, 28, 25, 27],
  tyler: [45, 52, 58, 62, 65, 60, 55, 50, 47, 44, 48, 53],
  sofia: [0,  0,  0,  12, 18, 15, 10, 0,  0,  0,  0,  0 ],
};

export function DriveScreen() {
  const {
    driveActive, setDriveActive,
    speed, usingRealGPS,
    driveScore, streak,
    familyMode, children, updateChildSpeed,
    apps,
  } = useStore();

  // Real GPS tracking — runs only when drive is active
  useSpeed(driveActive);

  // Simulate child device speeds (in a real app, these come from Firebase/Supabase)
  const childFrames = useRef<Record<string, number>>({ emma: 0, tyler: 0, sofia: 0 });
  useEffect(() => {
    if (!familyMode) return;
    const activeChildren = children.filter((c) => c.active);
    if (!activeChildren.length) return;

    const interval = setInterval(() => {
      activeChildren.forEach((c) => {
        const pattern = CHILD_PATTERNS[c.id] ?? [0];
        const frame = childFrames.current[c.id] ?? 0;
        updateChildSpeed(c.id, pattern[frame % pattern.length]);
        childFrames.current[c.id] = frame + 1;
      });
    }, 1600);

    return () => clearInterval(interval);
  }, [familyMode, children]);

  const lockedApps = apps.filter((a) => a.locked);
  const activeChildren = children.filter((c) => c.active);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Status pill */}
        <View style={styles.pillRow}>
          <View style={[styles.pill, driveActive ? styles.pillActive : styles.pillOff]}>
            <View style={[styles.dot, { backgroundColor: driveActive ? '#22c55e' : '#d1d5db' }]} />
            <Text style={[styles.pillText, { color: driveActive ? '#15803d' : '#9ca3af' }]}>
              {driveActive ? 'Drive Focus Active' : 'Drive Focus Off'}
            </Text>
          </View>
        </View>

        {/* GPS badge */}
        {driveActive && (
          <View style={styles.gpsBadgeRow}>
            <View style={[styles.gpsBadge, usingRealGPS ? styles.gpsBadgeReal : styles.gpsBadgeSim]}>
              <Text style={[styles.gpsBadgeText, { color: usingRealGPS ? '#15803d' : '#9ca3af' }]}>
                {usingRealGPS ? '📍 Live GPS' : '● Simulated'}
              </Text>
            </View>
          </View>
        )}

        {/* Streak + Score */}
        <View style={styles.statsRow}>
          <View style={styles.statPill}>
            <Text style={styles.statEmoji}>🔥</Text>
            <Text style={styles.statNum}>{streak}</Text>
            <Text style={styles.statLabel}>streak</Text>
          </View>
          <View style={styles.divider} />
          <View style={[styles.statPill, styles.statPillGreen]}>
            <Text style={styles.statEmoji}>🏆</Text>
            <Text style={[styles.statNum, { color: '#16a34a' }]}>{driveScore}</Text>
            <Text style={[styles.statLabel, { color: '#22c55e' }]}>Drive Score</Text>
          </View>
        </View>

        {/* Main toggle */}
        <TouchableOpacity
          style={styles.toggleCard}
          onPress={() => setDriveActive(!driveActive)}
          activeOpacity={0.8}
        >
          <View>
            <Text style={styles.toggleTitle}>
              {driveActive ? 'Safr is ACTIVE' : 'Safr is OFF'}
            </Text>
            <Text style={styles.toggleSub}>
              {driveActive ? 'Tap to turn off' : 'Tap to turn on'}
            </Text>
          </View>
          <View style={[styles.toggle, driveActive ? styles.toggleOn : styles.toggleOff]}>
            <View style={[styles.knob, driveActive ? styles.knobRight : styles.knobLeft]} />
          </View>
        </TouchableOpacity>

        {/* Speed gauge */}
        <View style={styles.gaugeCard}>
          <SpeedGauge speed={speed} size={160} />
        </View>

        {/* Allowed apps */}
        <Text style={styles.sectionLabel}>Allowed while driving</Text>
        <View style={styles.allowedRow}>
          {[
            { label: 'Maps',  color: '#10b981', letter: 'M' },
            { label: 'Music', color: '#a855f7', letter: '♪' },
            { label: 'Calls', color: '#3b82f6', letter: '☎' },
            { label: 'SOS',   color: '#ef4444', letter: '!' },
          ].map((a) => (
            <View key={a.label} style={styles.allowedApp}>
              <View style={[styles.appIcon, { backgroundColor: a.color }]}>
                <Text style={styles.appIconText}>{a.letter}</Text>
              </View>
              <Text style={styles.appLabel}>{a.label}</Text>
            </View>
          ))}
        </View>

        {/* Family gauges — only active children */}
        {familyMode && activeChildren.length > 0 && (
          <>
            <Text style={styles.sectionLabel}>Family Members Driving</Text>
            {activeChildren.map((c) => (
              <ChildGauge key={c.id} child={c} />
            ))}
          </>
        )}

        {familyMode && activeChildren.length === 0 && (
          <View style={styles.emptyFamily}>
            <Text style={styles.emptyFamilyText}>No children have Safr active.</Text>
          </View>
        )}

        {/* Locked apps */}
        <Text style={styles.sectionLabel}>Locked while driving</Text>
        {lockedApps.map((a) => (
          <View key={a.id} style={styles.lockedRow}>
            <View style={[styles.appIcon, { backgroundColor: a.color }]}>
              <Text style={styles.appIconText}>{a.name[0]}</Text>
            </View>
            <Text style={styles.lockedName}>{a.name}</Text>
            <Text style={styles.lockIcon}>🔒</Text>
          </View>
        ))}
        {lockedApps.length === 0 && (
          <Text style={styles.noLocked}>No apps locked. Add them in Settings.</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const GREEN = '#22c55e';
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f9fafb' },
  scroll: { padding: 16, paddingBottom: 32 },

  pillRow: { alignItems: 'center', marginBottom: 8 },
  pill: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 999, borderWidth: 1 },
  pillActive: { backgroundColor: '#f0fdf4', borderColor: '#86efac' },
  pillOff: { backgroundColor: '#f9fafb', borderColor: '#e5e7eb' },
  dot: { width: 7, height: 7, borderRadius: 4, marginRight: 6 },
  pillText: { fontSize: 10, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1 },

  gpsBadgeRow: { alignItems: 'center', marginBottom: 8 },
  gpsBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20, borderWidth: 1 },
  gpsBadgeReal: { backgroundColor: '#f0fdf4', borderColor: '#86efac' },
  gpsBadgeSim: { backgroundColor: '#f9fafb', borderColor: '#e5e7eb' },
  gpsBadgeText: { fontSize: 10, fontWeight: '700' },

  statsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 10, gap: 10 },
  statPill: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#fff7ed', borderWidth: 1, borderColor: '#fed7aa', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  statPillGreen: { backgroundColor: '#f0fdf4', borderColor: '#86efac' },
  statEmoji: { fontSize: 13 },
  statNum: { fontSize: 13, fontWeight: '900', color: '#ea580c' },
  statLabel: { fontSize: 9, fontWeight: '600', color: '#fb923c' },
  divider: { width: 1, height: 16, backgroundColor: '#e5e7eb' },

  toggleCard: {
    backgroundColor: '#fff', borderRadius: 16, borderWidth: 1, borderColor: '#f3f4f6',
    padding: 14, marginBottom: 10, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', shadowColor: '#000', shadowOpacity: 0.05,
    shadowRadius: 4, shadowOffset: { width: 0, height: 1 }, elevation: 1,
  },
  toggleTitle: { fontSize: 14, fontWeight: '800', color: '#111827' },
  toggleSub: { fontSize: 10, color: '#9ca3af', marginTop: 2 },
  toggle: { width: 54, height: 30, borderRadius: 15, padding: 3, justifyContent: 'center' },
  toggleOn: { backgroundColor: GREEN },
  toggleOff: { backgroundColor: '#e5e7eb' },
  knob: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#fff', shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 3, shadowOffset: { width: 0, height: 1 }, elevation: 2 },
  knobRight: { alignSelf: 'flex-end' },
  knobLeft: { alignSelf: 'flex-start' },

  gaugeCard: {
    backgroundColor: '#fff', borderRadius: 18, borderWidth: 1, borderColor: '#f3f4f6',
    padding: 16, marginBottom: 10, alignItems: 'center',
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 1,
  },

  sectionLabel: { fontSize: 9, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 2, color: '#9ca3af', marginBottom: 8, marginTop: 6 },

  allowedRow: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  allowedApp: { flex: 1, alignItems: 'center', backgroundColor: '#f9fafb', borderRadius: 14, borderWidth: 1, borderColor: '#f3f4f6', paddingVertical: 8 },
  appIcon: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  appIconText: { color: '#fff', fontSize: 12, fontWeight: '900' },
  appLabel: { fontSize: 9, fontWeight: '700', color: '#374151' },

  emptyFamily: { padding: 12, alignItems: 'center', marginBottom: 8 },
  emptyFamilyText: { fontSize: 11, color: '#9ca3af' },

  lockedRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff5f5', borderRadius: 14, borderWidth: 1,
    borderColor: '#fee2e2', padding: 8, marginBottom: 5,
  },
  lockedName: { flex: 1, fontSize: 12, fontWeight: '700', color: '#111827', marginLeft: 8 },
  lockIcon: { fontSize: 12 },
  noLocked: { fontSize: 10, color: '#9ca3af', textAlign: 'center', marginTop: 4 },
});
