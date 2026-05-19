import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { DriveScreen } from './src/screens/DriveScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';

const Tab = createBottomTabNavigator();
const GREEN = '#22c55e';

function TabIcon({ label, active }: { label: string; active: boolean }) {
  const icon = label === 'Drive' ? '🛡️' : '⚙️';
  return (
    <View style={[tabStyles.iconWrap, active && tabStyles.iconActive]}>
      <Text style={tabStyles.iconEmoji}>{icon}</Text>
      <Text style={[tabStyles.iconLabel, { color: active ? GREEN : '#9ca3af' }]}>
        {label}
      </Text>
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar style="dark" />
        <Tab.Navigator
          screenOptions={({ route }) => ({
            headerShown: false,
            tabBarStyle: tabStyles.bar,
            tabBarShowLabel: false,
            tabBarIcon: ({ focused }) => (
              <TabIcon label={route.name} active={focused} />
            ),
          })}
        >
          <Tab.Screen name="Drive" component={DriveScreen} />
          <Tab.Screen name="Settings" component={SettingsScreen} />
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const tabStyles = StyleSheet.create({
  bar: {
    backgroundColor: '#fff',
    borderTopColor: '#f3f4f6',
    borderTopWidth: 1,
    height: 80,
    paddingBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: -2 },
    elevation: 8,
  },
  iconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 6,
    borderRadius: 12,
  },
  iconActive: { backgroundColor: '#f0fdf4' },
  iconEmoji: { fontSize: 18 },
  iconLabel: { fontSize: 10, fontWeight: '700', marginTop: 2 },
});
