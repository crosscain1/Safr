# Safr — React Native App

Real GPS speed tracking, family mode, app locking.

## Run in 3 steps

### 1. Install Node.js (if not already)
Download the installer from https://nodejs.org and run it.

### 2. Install dependencies
Open Terminal, navigate to this folder, then run:
```
cd ~/Desktop/safr-app
npm install
```

### 3. Start the app
```
npm start
```
Then scan the QR code with the **Expo Go** app on your iPhone or Android phone.
Download Expo Go from the App Store or Google Play.

## Real speed tracking
- The app requests GPS permission on first launch
- `src/hooks/useSpeed.ts` uses `expo-location` to watch real device speed
- Speed updates every second using `Location.Accuracy.BestForNavigation`
- Falls back gracefully if permission is denied

## Family mode
- Toggle Family Mode in Settings
- Each child with Safr Active shows a live speed gauge on the Drive tab
- Toggle a child OFF → their gauge disappears from the Drive screen instantly
- Child speeds are currently simulated — in production, connect to Firebase/Supabase
  so each child device pushes their real GPS speed to the parent's view

## App locking
- Toggle apps on/off in Settings → App Lock List
- Locked apps show on Drive tab
- Real blocking (preventing the user from opening TikTok etc.) requires
  iOS Screen Time API (ManagedSettings framework) — needs a native Swift module
  added via Expo Modules or EAS Build

## Build for App Store / Google Play
```
npm install -g eas-cli
eas build --platform ios
eas build --platform android
```
