import { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  Switch, TextInput, StyleSheet, SafeAreaView, Alert,
} from 'react-native';
import { useStore } from '../context/store';

const GREEN = '#22c55e';

export function SettingsScreen() {
  const {
    plan, setPlan,
    familyMode, setFamilyMode,
    children, toggleChild,
    apps, toggleApp,
    driveScore, streak,
    account,
  } = useStore();

  const [appSearch, setAppSearch] = useState('');
  const [speedThresh, setSpeedThresh] = useState(15);

  const planLabel = plan === 'family' ? 'Family Mode — $14/mo' : 'Solo Mode — $9/mo';

  function handlePlanChange(newPlan: 'solo' | 'family') {
    const price = newPlan === 'family' ? '$14' : '$9';
    Alert.alert(
      'Change Plan',
      `Switch to ${newPlan === 'family' ? 'Family Mode' : 'Solo Mode'} for ${price}/month?\n\nYou agree to be charged ${price}/month after your trial ends.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: `Confirm — ${price}/mo`,
          onPress: () => {
            setPlan(newPlan);
            if (newPlan === 'family') setFamilyMode(true);
            else setFamilyMode(false);
          },
        },
      ]
    );
  }

  const filteredApps = apps.filter((a) =>
    a.name.toLowerCase().includes(appSearch.toLowerCase())
  );
  const categories = [...new Set(filteredApps.map((a) => a.category))];

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.screenTitle}>Settings</Text>

        {/* ── Subscription ── */}
        <Text style={styles.sectionLabel}>Subscription</Text>
        <View style={styles.subCard}>
          <View style={styles.subRow}>
            <View>
              <Text style={styles.subPlanName}>
                {plan === 'family' ? 'Family Mode' : 'Solo Mode'}
              </Text>
              <Text style={styles.subRenewal}>{planLabel} · Renews Jun 18</Text>
            </View>
            <View style={styles.activeBadge}>
              <Text style={styles.activeBadgeText}>Active</Text>
            </View>
          </View>
          <View style={styles.subBtns}>
            <TouchableOpacity
              style={styles.subBtn}
              onPress={() => handlePlanChange(plan === 'solo' ? 'family' : 'solo')}
            >
              <Text style={styles.subBtnText}>
                {plan === 'solo' ? 'Upgrade to Family' : 'Switch to Solo'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={() =>
                Alert.alert(
                  'Cancel Trial?',
                  "You'll lose access to Drive Focus and all safety features at the end of your trial period.",
                  [
                    { text: 'Never Mind', style: 'cancel' },
                    { text: 'Yes, Cancel', style: 'destructive', onPress: () => {} },
                  ]
                )
              }
            >
              <Text style={styles.cancelBtnText}>Cancel Trial</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ── Account Mode ── */}
        <Text style={styles.sectionLabel}>Account Mode</Text>
        <View style={styles.card}>
          <View style={styles.cardRow}>
            <View>
              <Text style={styles.cardTitle}>{familyMode ? 'Family Mode' : 'Solo Mode'}</Text>
              <Text style={styles.cardSub}>
                {familyMode ? "Managing your family's safety." : 'Just you.'}
              </Text>
            </View>
            <Switch
              value={familyMode}
              onValueChange={(v) => {
                if (v && plan !== 'family') {
                  Alert.alert(
                    'Upgrade Required',
                    'Family Mode requires the Family plan at $14/month.',
                    [
                      { text: 'Cancel', style: 'cancel' },
                      { text: 'Upgrade Now', onPress: () => handlePlanChange('family') },
                    ]
                  );
                } else {
                  setFamilyMode(v);
                }
              }}
              trackColor={{ false: '#e5e7eb', true: GREEN }}
              thumbColor="#fff"
            />
          </View>
        </View>

        {/* ── Children (Family mode only) ── */}
        {familyMode && (
          <>
            <Text style={styles.sectionLabel}>Your Children</Text>
            {children.map((c) => (
              <View key={c.id} style={styles.childCard}>
                <View style={[styles.childAvatar, { backgroundColor: c.color }]}>
                  <Text style={styles.childInitials}>{c.initials}</Text>
                </View>
                <View style={styles.childInfo}>
                  <Text style={styles.childName}>{c.name}</Text>
                  <Text style={styles.childAge}>
                    Age {c.age} ·{' '}
                    <Text style={{ color: c.active ? GREEN : '#9ca3af' }}>
                      {c.active ? 'Safr Active' : 'Safr Off'}
                    </Text>
                  </Text>
                </View>
                <Switch
                  value={c.active}
                  onValueChange={() => toggleChild(c.id)}
                  trackColor={{ false: '#e5e7eb', true: GREEN }}
                  thumbColor="#fff"
                />
              </View>
            ))}

            {/* Invite child */}
            <View style={styles.inviteCard}>
              <Text style={styles.inviteTitle}>📲 Invite a Child</Text>
              <Text style={styles.inviteDesc}>
                Send your child a link. When they tap it, Safr automatically connects to your account.
              </Text>
              <View style={styles.linkRow}>
                <Text style={styles.linkText}>safr.app/join/xK9m2pR</Text>
                <TouchableOpacity
                  style={styles.copyBtn}
                  onPress={() => Alert.alert('Copied!', 'Invite link copied to clipboard.')}
                >
                  <Text style={styles.copyBtnText}>Copy</Text>
                </TouchableOpacity>
              </View>
            </View>
          </>
        )}

        {/* ── Speed Threshold ── */}
        <Text style={styles.sectionLabel}>Speed & Activation</Text>
        <View style={styles.card}>
          <View style={styles.cardRow}>
            <Text style={styles.cardTitle}>Activate above</Text>
            <Text style={[styles.cardTitle, { color: GREEN }]}>{speedThresh} mph</Text>
          </View>
          <Text style={styles.cardSub}>Drive Focus locks apps above this speed.</Text>
        </View>

        {/* ── App Lock List ── */}
        <Text style={styles.sectionLabel}>App Lock List</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search apps…"
          value={appSearch}
          onChangeText={setAppSearch}
          placeholderTextColor="#9ca3af"
        />

        {categories.map((cat) => (
          <View key={cat}>
            <Text style={styles.catLabel}>{cat}</Text>
            {filteredApps
              .filter((a) => a.category === cat)
              .map((a) => (
                <View key={a.id} style={styles.appRow}>
                  <View style={[styles.appIcon, { backgroundColor: a.color }]}>
                    <Text style={styles.appIconText}>{a.name[0]}</Text>
                  </View>
                  <Text style={styles.appName}>{a.name}</Text>
                  <Switch
                    value={a.locked}
                    onValueChange={() => toggleApp(a.id)}
                    trackColor={{ false: '#e5e7eb', true: GREEN }}
                    thumbColor="#fff"
                  />
                </View>
              ))}
          </View>
        ))}

        {/* ── Drive Stats ── */}
        <Text style={styles.sectionLabel}>Your Stats</Text>
        <View style={styles.statsCard}>
          <View style={styles.statBlock}>
            <Text style={styles.statNum}>🔥 {streak}</Text>
            <Text style={styles.statLabel}>Day Streak</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBlock}>
            <Text style={styles.statNum}>🏆 {driveScore}</Text>
            <Text style={styles.statLabel}>Drive Score</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBlock}>
            <Text style={styles.statNum}>2.1M</Text>
            <Text style={styles.statLabel}>Trips Safe</Text>
          </View>
        </View>

        {/* ── Account ── */}
        <Text style={styles.sectionLabel}>Account</Text>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            {account ? `${account.firstName} ${account.lastName}` : 'Jordan Smith'}
          </Text>
          <Text style={styles.cardSub}>{account?.email ?? 'jordan@email.com'}</Text>
        </View>
        <TouchableOpacity
          style={styles.signOutBtn}
          onPress={() =>
            Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Sign Out', style: 'destructive', onPress: () => {} },
            ])
          }
        >
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f9fafb' },
  scroll: { padding: 16, paddingBottom: 40 },
  screenTitle: { fontSize: 26, fontWeight: '900', color: '#111827', marginBottom: 16 },
  sectionLabel: {
    fontSize: 9, fontWeight: '700', textTransform: 'uppercase',
    letterSpacing: 2, color: '#9ca3af', marginBottom: 8, marginTop: 16,
  },

  subCard: {
    backgroundColor: '#0f172a', borderRadius: 18, padding: 14, marginBottom: 8,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
  },
  subRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  subPlanName: { fontSize: 14, fontWeight: '800', color: '#fff' },
  subRenewal: { fontSize: 10, color: 'rgba(255,255,255,0.4)', marginTop: 2 },
  activeBadge: { backgroundColor: GREEN, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  activeBadgeText: { fontSize: 9, fontWeight: '800', color: '#fff', textTransform: 'uppercase' },
  subBtns: { flexDirection: 'row', gap: 8 },
  subBtn: { flex: 1, padding: 9, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.1)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)', alignItems: 'center' },
  subBtnText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  cancelBtn: { flex: 1, padding: 9, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', alignItems: 'center' },
  cancelBtnText: { color: 'rgba(255,255,255,0.45)', fontSize: 11, fontWeight: '600' },

  card: {
    backgroundColor: '#fff', borderRadius: 16, borderWidth: 1, borderColor: '#f3f4f6',
    padding: 12, marginBottom: 8, shadowColor: '#000', shadowOpacity: 0.04,
    shadowRadius: 4, shadowOffset: { width: 0, height: 1 }, elevation: 1,
  },
  cardRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardTitle: { fontSize: 13, fontWeight: '800', color: '#111827' },
  cardSub: { fontSize: 10, color: '#9ca3af', marginTop: 2 },

  childCard: {
    backgroundColor: '#fff', borderRadius: 16, borderWidth: 1, borderColor: '#f3f4f6',
    padding: 12, marginBottom: 6, flexDirection: 'row', alignItems: 'center',
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, shadowOffset: { width: 0, height: 1 }, elevation: 1,
  },
  childAvatar: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  childInitials: { color: '#fff', fontSize: 13, fontWeight: '800' },
  childInfo: { flex: 1 },
  childName: { fontSize: 13, fontWeight: '800', color: '#111827' },
  childAge: { fontSize: 10, color: '#9ca3af', marginTop: 1 },

  inviteCard: {
    backgroundColor: '#f0fdf4', borderRadius: 16, borderWidth: 1.5, borderColor: '#86efac',
    padding: 14, marginBottom: 8,
  },
  inviteTitle: { fontSize: 13, fontWeight: '800', color: '#15803d', marginBottom: 4 },
  inviteDesc: { fontSize: 11, color: '#16a34a', lineHeight: 17, marginBottom: 10 },
  linkRow: {
    backgroundColor: '#fff', borderWidth: 1, borderColor: '#bbf7d0', borderRadius: 10,
    padding: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  linkText: { fontSize: 11, color: '#6b7280', fontFamily: 'monospace' },
  copyBtn: { backgroundColor: GREEN, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  copyBtnText: { color: '#fff', fontSize: 10, fontWeight: '800' },

  searchInput: {
    backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#e5e7eb', borderRadius: 12,
    padding: 10, fontSize: 12, color: '#111827', marginBottom: 8,
  },
  catLabel: {
    fontSize: 9, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1,
    color: '#9ca3af', marginTop: 10, marginBottom: 5,
  },
  appRow: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff',
    borderRadius: 12, borderWidth: 1, borderColor: '#f3f4f6', padding: 8,
    marginBottom: 5, shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 }, elevation: 1,
  },
  appIcon: { width: 30, height: 30, borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  appIconText: { color: '#fff', fontSize: 12, fontWeight: '900' },
  appName: { flex: 1, fontSize: 12, fontWeight: '600', color: '#111827' },

  statsCard: {
    backgroundColor: '#fff', borderRadius: 16, borderWidth: 1, borderColor: '#f3f4f6',
    padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around',
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, shadowOffset: { width: 0, height: 1 }, elevation: 1,
  },
  statBlock: { alignItems: 'center' },
  statNum: { fontSize: 16, fontWeight: '900', color: '#111827' },
  statLabel: { fontSize: 9, color: '#9ca3af', marginTop: 2, textTransform: 'uppercase', letterSpacing: 1 },
  statDivider: { width: 1, height: 32, backgroundColor: '#f3f4f6' },

  signOutBtn: {
    marginTop: 8, padding: 13, borderRadius: 14, borderWidth: 1.5,
    borderColor: '#fecaca', backgroundColor: '#fff5f5', alignItems: 'center',
  },
  signOutText: { color: '#dc2626', fontSize: 13, fontWeight: '700' },
});
