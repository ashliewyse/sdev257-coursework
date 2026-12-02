import { createContext, useContext, useEffect, useState } from 'react';
import { AppState, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import NetInfo, { useNetInfo } from '@react-native-community/netinfo';
import { colors } from '../theme';

// Web's default probe is '/', which is not the app's data endpoint in Snack.
// SWAPI permits browser requests. Phones retain native reachability detection.
if (Platform.OS === 'web') {
  NetInfo.configure({
    reachabilityUrl: 'https://www.swapi.tech/api/',
    reachabilityMethod: 'GET',
    reachabilityTest: async response => response.status === 200,
    reachabilityRequestTimeout: 10000,
  });
}

const ConnectionContext = createContext(null);

// One monitor is shared by all screens. A connected Wi-Fi network may still
// have no internet access; check reachability as well as the network link.
export function ConnectionProvider({ children }) {
  const { isConnected, isInternetReachable } = useNetInfo();
  const [checking, setChecking] = useState(false);
  const offline = isConnected === false || isInternetReachable === false;

  useEffect(() => {
    const subscription = AppState.addEventListener('change', state => {
      // Refresh after returning from Wi-Fi settings, especially on iOS.
      if (state === 'active') NetInfo.refresh().catch(() => {});
    });
    return () => subscription.remove();
  }, []);

  async function checkConnection() {
    if (checking) return;
    setChecking(true);
    try {
      await NetInfo.refresh();
    } catch {
      // A failed probe must not falsely clear the last offline warning.
    } finally {
      setChecking(false);
    }
  }

  return (
    <ConnectionContext.Provider value={{ offline, isConnected, checking, checkConnection }}>
      {children}
    </ConnectionContext.Provider>
  );
}

export const useConnection = () => useContext(ConnectionContext);

export default function ConnectionStatus() {
  const { offline, isConnected, checking, checkConnection } = useConnection();
  if (!offline) return null;

  return (
    <View style={styles.banner}>
      <View accessibilityRole="alert" accessibilityLiveRegion="polite">
        <Text style={styles.title}>{isConnected === false ? "You're offline" : 'Connection unavailable'}</Text>
        <Text style={styles.message}>
          Check Wi-Fi or mobile data, or try again if the data service is unavailable. Items already loaded stay available until you close the app.
        </Text>
      </View>
      <Pressable onPress={checkConnection} disabled={checking}
        accessibilityRole="button" accessibilityLabel="Check connection"
        accessibilityState={{ disabled: checking, busy: checking }}
        style={[styles.button, checking && styles.disabled]}>
        <Text style={styles.buttonText}>{checking ? 'Checking...' : 'Check connection'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { marginHorizontal: 24, marginTop: 12, padding: 14, borderRadius: 10,
    backgroundColor: '#352c18', borderWidth: 1, borderColor: '#8b773c' },
  title: { color: colors.accent, fontSize: 16, fontWeight: '700', marginBottom: 5 },
  message: { color: colors.text, fontSize: 13, lineHeight: 19 },
  button: { alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center',
    paddingHorizontal: 12, marginTop: 8, borderRadius: 6, backgroundColor: colors.accent },
  buttonText: { color: colors.background, fontWeight: '700', fontSize: 13 },
  disabled: { opacity: 0.65 },
});
