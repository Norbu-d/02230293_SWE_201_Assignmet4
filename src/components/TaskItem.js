import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Switch } from 'react-native';

/**
 * Single task row.
 * task: { id, title, dueDate, notificationsEnabled, notificationId }
 * onPress: navigate to detail
 * onToggleNotification: enable/disable notification for this task
 */
export default function TaskItem({ task, onPress, onToggleNotification }) {
  const due = new Date(task.dueDate);
  const isOverdue = due < new Date();

  return (
    <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.info}>
        <Text style={[styles.title, isOverdue && styles.overdue]} numberOfLines={1}>
          {task.title}
        </Text>
        <Text style={[styles.due, isOverdue && styles.overdue]}>
          Due: {due.toLocaleString()}
        </Text>
      </View>
      <View style={styles.right}>
        {/* Bell toggle per task */}
        <Switch
          value={task.notificationsEnabled}
          onValueChange={(val) => onToggleNotification(task, val)}
          trackColor={{ false: '#ccc', true: '#FF6B35' }}
          thumbColor="#fff"
        />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 12,
    marginVertical: 6,
    padding: 14,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  info: { flex: 1 },
  title: { fontSize: 16, fontWeight: '600', color: '#1a1a1a' },
  due: { fontSize: 12, color: '#888', marginTop: 4 },
  overdue: { color: '#e74c3c' },
  right: { marginLeft: 12 },
});
