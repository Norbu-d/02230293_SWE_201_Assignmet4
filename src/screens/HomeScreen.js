import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet,
  TouchableOpacity, Alert, ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import * as Notifications from 'expo-notifications';

import TaskItem from '../components/TaskItem';
import PermissionBanner from '../components/PermissionBanner';
import { loadTasks, updateTask, deleteTask } from '../store/taskStore';
import {
  registerForPushNotifications,
  scheduleTaskNotification,
  cancelTaskNotification,
} from '../notifications/notificationService';

export default function HomeScreen({ navigation }) {
  const [tasks, setTasks] = useState([]);
  const [permStatus, setPermStatus] = useState('loading');
  const [pushToken, setPushToken] = useState(null);

  // Register for push on first load
  useEffect(() => {
    async function init() {
      const token = await registerForPushNotifications();
      setPushToken(token);

      const { status } = await Notifications.getPermissionsAsync();
      setPermStatus(status);
    }
    init();
  }, []);

  // Reload tasks every time screen is focused
  useFocusEffect(
    useCallback(() => {
      loadTasks().then(setTasks);
    }, [])
  );

  // Show foreground notification as an in-app alert
  useEffect(() => {
    const sub = Notifications.addNotificationReceivedListener((notification) => {
      const { title, body } = notification.request.content;
      Alert.alert(title || 'Reminder', body || '');
    });
    return () => sub.remove();
  }, []);

  async function handleToggleNotification(task, enable) {
    if (enable) {
      const notificationId = await scheduleTaskNotification(task);
      const updated = await updateTask(task.id, { notificationsEnabled: true, notificationId });
      setTasks(updated);
    } else {
      await cancelTaskNotification(task.notificationId);
      const updated = await updateTask(task.id, { notificationsEnabled: false, notificationId: null });
      setTasks(updated);
    }
  }

  async function handleDelete(taskId, notificationId) {
    Alert.alert('Delete Task', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          await cancelTaskNotification(notificationId);
          const updated = await deleteTask(taskId);
          setTasks(updated);
        },
      },
    ]);
  }

  return (
    <View style={styles.container}>
      <PermissionBanner status={permStatus} />

      {permStatus === 'loading' && (
        <ActivityIndicator style={{ margin: 16 }} color="#FF6B35" />
      )}

      {pushToken && (
        <Text style={styles.tokenNote} numberOfLines={1}>
          Push token registered
        </Text>
      )}

      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TaskItem
            task={item}
            onPress={() => navigation.navigate('TaskDetail', { taskId: item.id })}
            onToggleNotification={handleToggleNotification}
          />
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>No tasks yet. Tap + to add one.</Text>
        }
        contentContainerStyle={{ paddingBottom: 100 }}
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddTask')}
        activeOpacity={0.8}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F6FA' },
  tokenNote: {
    fontSize: 11,
    color: '#27ae60',
    marginHorizontal: 16,
    marginBottom: 4,
  },
  empty: {
    textAlign: 'center',
    color: '#aaa',
    marginTop: 60,
    fontSize: 15,
  },
  fab: {
    position: 'absolute',
    right: 24,
    bottom: 32,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FF6B35',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
  fabText: { fontSize: 30, color: '#fff', lineHeight: 34 },
});
