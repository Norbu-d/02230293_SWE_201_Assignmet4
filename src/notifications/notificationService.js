import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { registerTokenOnBackend } from '../api/backendApi';

// ─── Android Notification Channel ────────────────────────────────────────────
export async function setupAndroidChannel() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('task-reminders', {
      name: 'Task Reminders',
      importance: Notifications.AndroidImportance.HIGH,
      sound: 'default',
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF6B35',
    });
  }
}

// ─── Permission Request ───────────────────────────────────────────────────────
export async function requestPermissions() {
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return { status: 'granted' };

  const { status } = await Notifications.requestPermissionsAsync();
  return { status };
}

// ─── Push Token Registration ──────────────────────────────────────────────────
export async function registerForPushNotifications() {
  await setupAndroidChannel();

  const { status } = await requestPermissions();
  if (status !== 'granted') return null;

  try {
    const tokenData = await Notifications.getExpoPushTokenAsync();
    const token = tokenData.data;
    console.log('Push token:', token);

    await registerTokenOnBackend(token);
    return token;
  } catch (err) {
    console.error('registerForPushNotifications:', err.message);
    return null;
  }
}

// ─── Schedule a Local Notification ───────────────────────────────────────────
export async function scheduleTaskNotification(task) {
  const trigger = new Date(task.dueDate);

  // Fire 10 minutes before due
  trigger.setMinutes(trigger.getMinutes() - 10);

  if (trigger <= new Date()) {
    console.warn('Trigger time is in the past, skipping schedule.');
    return null;
  }

  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Task Due Soon',
      body: `"${task.title}" is due in 10 minutes.`,
      sound: 'default',
      data: { taskId: task.id, screen: 'TaskDetail' },
      categoryIdentifier: 'task-reminder',
    },
    trigger: {
      date: trigger,
      channelId: 'task-reminders',
    },
  });

  return notificationId;
}

// ─── Cancel a Scheduled Notification ─────────────────────────────────────────
export async function cancelTaskNotification(notificationId) {
  if (!notificationId) return;
  await Notifications.cancelScheduledNotificationAsync(notificationId);
}

// ─── Tap Handler (background/closed state navigation) ────────────────────────
export function setupNotificationHandler(navigationRef) {
  Notifications.addNotificationResponseReceivedListener((response) => {
    const data = response.notification.request.content.data;
    if (data?.screen === 'TaskDetail' && data?.taskId && navigationRef?.current) {
      navigationRef.current.navigate('TaskDetail', { taskId: data.taskId });
    }
  });
}