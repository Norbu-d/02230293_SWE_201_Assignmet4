import React, { useState } from 'react';
import {
  View, Text, TextInput, StyleSheet,
  TouchableOpacity, Switch, Alert, ScrollView, ActivityIndicator, Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import uuid from 'react-native-uuid';

import { addTask } from '../store/taskStore';
import { scheduleTaskNotification } from '../notifications/notificationService';

export default function AddTaskScreen({ navigation }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState(new Date(Date.now() + 60 * 60 * 1000));
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [notifyEnabled, setNotifyEnabled] = useState(true);
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    if (!title.trim()) {
      Alert.alert('Missing title', 'Please enter a task title.');
      return;
    }

    setSaving(true);

    const task = {
      id: uuid.v4(),
      title: title.trim(),
      description: description.trim(),
      dueDate: dueDate.toISOString(),
      notificationsEnabled: notifyEnabled,
      notificationId: null,
      createdAt: new Date().toISOString(),
    };

    if (notifyEnabled) {
      const notificationId = await scheduleTaskNotification(task);
      task.notificationId = notificationId;
    }

    await addTask(task);
    setSaving(false);
    navigation.goBack();
  }

  function onDateChange(event, selected) {
    setShowDatePicker(false);
    if (event.type === 'dismissed') return;
    if (selected) {
      // Keep existing time, only update date
      const updated = new Date(dueDate);
      updated.setFullYear(selected.getFullYear());
      updated.setMonth(selected.getMonth());
      updated.setDate(selected.getDate());
      setDueDate(updated);
      // On Android, show time picker after date is selected
      if (Platform.OS === 'android') setShowTimePicker(true);
    }
  }

  function onTimeChange(event, selected) {
    setShowTimePicker(false);
    if (event.type === 'dismissed') return;
    if (selected) {
      const updated = new Date(dueDate);
      updated.setHours(selected.getHours());
      updated.setMinutes(selected.getMinutes());
      setDueDate(updated);
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.label}>Task Title *</Text>
      <TextInput
        style={styles.input}
        value={title}
        onChangeText={setTitle}
        placeholder="e.g. Submit assignment"
        maxLength={80}
      />

      <Text style={styles.label}>Description</Text>
      <TextInput
        style={[styles.input, styles.multiline]}
        value={description}
        onChangeText={setDescription}
        placeholder="Optional details..."
        multiline
        numberOfLines={3}
      />

      <Text style={styles.label}>Due Date & Time</Text>
      <Text style={styles.selectedDate}>{dueDate.toLocaleString()}</Text>

      <View style={styles.dateRow}>
        <TouchableOpacity style={styles.dateButton} onPress={() => setShowDatePicker(true)}>
          <Text style={styles.dateButtonText}>Pick Date</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.dateButton} onPress={() => setShowTimePicker(true)}>
          <Text style={styles.dateButtonText}>Pick Time</Text>
        </TouchableOpacity>
      </View>

      {showDatePicker && (
        <DateTimePicker
          value={dueDate}
          mode="date"
          display="default"
          minimumDate={new Date()}
          onChange={onDateChange}
        />
      )}

      {showTimePicker && (
        <DateTimePicker
          value={dueDate}
          mode="time"
          display="default"
          onChange={onTimeChange}
        />
      )}

      <View style={styles.row}>
        <Text style={styles.label}>Enable Reminder</Text>
        <Switch
          value={notifyEnabled}
          onValueChange={setNotifyEnabled}
          trackColor={{ false: '#ccc', true: '#FF6B35' }}
          thumbColor="#fff"
        />
      </View>
      {notifyEnabled && (
        <Text style={styles.hint}>You'll get a notification 10 minutes before the due time.</Text>
      )}

      <TouchableOpacity
        style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
        onPress={handleSave}
        disabled={saving}
        activeOpacity={0.8}
      >
        {saving
          ? <ActivityIndicator color="#fff" />
          : <Text style={styles.saveBtnText}>Save Task</Text>
        }
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F6FA' },
  content: { padding: 20, paddingBottom: 40 },
  label: { fontSize: 14, fontWeight: '600', color: '#555', marginBottom: 6, marginTop: 16 },
  input: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  multiline: { height: 80, textAlignVertical: 'top' },
  selectedDate: {
    fontSize: 15,
    color: '#333',
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginBottom: 8,
  },
  dateRow: {
    flexDirection: 'row',
    gap: 10,
  },
  dateButton: {
    flex: 1,
    backgroundColor: '#FF6B35',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  dateButtonText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  hint: { fontSize: 12, color: '#888', marginTop: 4 },
  saveBtn: {
    backgroundColor: '#FF6B35',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 28,
  },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});