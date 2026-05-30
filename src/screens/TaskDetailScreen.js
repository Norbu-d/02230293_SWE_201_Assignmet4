import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, Switch,
  TouchableOpacity, Alert, ScrollView, ActivityIndicator,
} from 'react-native';

import { loadTasks, updateTask, deleteTask } from '../store/taskStore';
import {
  scheduleTaskNotification,
  cancelTaskNotification,
} from '../notifications/notificationService';
import { triggerRemoteNotification } from '../api/backendApi';

export default function TaskDetailScreen({ route, navigation }) {
  const { taskId } = route.params;
  const [task, setTask] = useState(null);
  const [triggering, setTriggering] = useState(false);

  useEffect(() => {
    loadTasks().then((tasks) => {
      const found = tasks.find((t) => t.id === taskId);
      setTask(found || null);
    });
  }, [taskId]);

  async function handleToggleNotification(enable) {
    if (enable) {
      const notificationId = await scheduleTaskNotification(task);
      const updated = await updateTask(task.id, { notificationsEnabled: true, notificationId });
      setTask((prev) => ({ ...prev, notificationsEnabled: true, notificationId }));
    } else {
      await cancelTaskNotification(task.notificationId);
      await updateTask(task.id, { notificationsEnabled: false, notificationId: null });
      setTask((prev) => ({ ...prev, notificationsEnabled: false, notificationId: null }));
    }
  }

  // Trigger a remote push from the backend (admin/test scenario)
  async function handleRemotePush() {
    setTriggering(true);
    try {
      await triggerRemoteNotification(
        null, // null = send to all registered devices on backend
        'Remote Update',
        `Task "${task.title}" has been updated remotely.`,
        { taskId: task.id, screen: 'TaskDetail' }
      );
      Alert.alert('Sent', 'Remote notification triggered from backend.');
    } catch {
      Alert.alert('Error', 'Could not trigger remote notification. Check backend.');
    } finally {
      setTriggering(false);
    }
  }

  async function handleDelete() {
    Alert.alert('Delete Task', 'Remove this task and its reminder?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          await cancelTaskNotification(task.notificationId);
          await deleteTask(task.id);
          navigation.goBack();
        },
      },
    ]);
  }

  if (!task) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color="#FF6B35" />
      </View>
    );
  }

  const due = new Date(task.dueDate);
  const isOverdue = due < new Date();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>{task.title}</Text>
      <Text style={[styles.due, isOverdue && styles.overdue]}>
        {isOverdue ? 'Overdue: ' : 'Due: '}{due.toLocaleString()}
      </Text>

      {task.description ? (
        <Text style={styles.desc}>{task.description}</Text>
      ) : null}

      <View style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.cardLabel}>Reminder Enabled</Text>
          <Switch
            value={task.notificationsEnabled}
            onValueChange={handleToggleNotification}
            trackColor={{ false: '#ccc', true: '#FF6B35' }}
            thumbColor="#fff"
          />
        </View>
        <Text style={styles.cardHint}>
          {task.notificationsEnabled
            ? 'You will be reminded 10 min before the due time.'
            : 'No reminder set for this task.'}
        </Text>
      </View>

      {/* Remote push trigger — demonstrates backend-triggered notification */}
      <TouchableOpacity
        style={[styles.remoteBtn, triggering && { opacity: 0.6 }]}
        onPress={handleRemotePush}
        disabled={triggering}
        activeOpacity={0.8}
      >
        {triggering
          ? <ActivityIndicator color="#fff" />
          : <Text style={styles.remoteBtnText}>Trigger Remote Notification (Test)</Text>
        }
      </TouchableOpacity>

      <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete} activeOpacity={0.8}>
        <Text style={styles.deleteBtnText}>Delete Task</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F6FA' },
  content: { padding: 20, paddingBottom: 60 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 22, fontWeight: '700', color: '#1a1a1a' },
  due: { fontSize: 14, color: '#888', marginTop: 6 },
  overdue: { color: '#e74c3c' },
  desc: { fontSize: 15, color: '#444', marginTop: 12, lineHeight: 22 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 16,
    marginTop: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardLabel: { fontSize: 15, fontWeight: '600', color: '#333' },
  cardHint: { fontSize: 12, color: '#888', marginTop: 8 },
  remoteBtn: {
    backgroundColor: '#3498db',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
  },
  remoteBtnText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  deleteBtn: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#e74c3c',
  },
  deleteBtnText: { color: '#e74c3c', fontWeight: '600', fontSize: 14 },
});
