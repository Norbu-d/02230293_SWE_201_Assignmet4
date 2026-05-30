import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import * as Linking from 'expo-linking';

/**
 * Shows a banner when notification permission is denied.
 * status: 'granted' | 'denied' | 'undetermined' | 'loading'
 */
export default function PermissionBanner({ status }) {
  if (status === 'granted' || status === 'loading') return null;

  const message =
    status === 'denied'
      ? 'Notifications are blocked. Open Settings to enable them.'
      : 'Notification permission not granted yet.';

  return (
    <View style={styles.banner}>
      <Text style={styles.text}>{message}</Text>
      {status === 'denied' && (
        <TouchableOpacity onPress={() => Linking.openSettings()}>
          <Text style={styles.link}>Open Settings</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: '#FFF3CD',
    borderLeftWidth: 4,
    borderLeftColor: '#FFC107',
    padding: 12,
    margin: 12,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  text: {
    flex: 1,
    fontSize: 13,
    color: '#856404',
  },
  link: {
    fontSize: 13,
    color: '#FF6B35',
    fontWeight: '600',
    marginLeft: 8,
  },
});
