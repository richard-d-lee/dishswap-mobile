import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { trpc } from '../utils/trpc';

export default function CreateSessionScreen({ navigation }: any) {
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [duration, setDuration] = useState('60');
  const [dishCount, setDishCount] = useState('');
  const [mealDescription, setMealDescription] = useState('');
  const [specialInstructions, setSpecialInstructions] = useState('');

  const createSessionMutation = trpc.sessions.create.useMutation({
    onSuccess: () => {
      Alert.alert('Success', 'Session created successfully!');
      navigation.navigate('Dashboard');
    },
    onError: (error) => {
      Alert.alert('Error', error.message || 'Failed to create session');
    },
  });

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  const handleTimeChange = (event: any, selectedTime?: Date) => {
    setShowTimePicker(Platform.OS === 'ios');
    if (selectedTime) {
      const newDate = new Date(date);
      newDate.setHours(selectedTime.getHours());
      newDate.setMinutes(selectedTime.getMinutes());
      setDate(newDate);
    }
  };

  const handleSubmit = () => {
    if (!duration) {
      Alert.alert('Error', 'Please enter a duration');
      return;
    }

    createSessionMutation.mutate({
      scheduledDate: date,
      estimatedDurationMinutes: parseInt(duration),
      dishCount: dishCount ? parseInt(dishCount) : undefined,
      mealDescription: mealDescription.trim() || undefined,
      specialInstructions: specialInstructions.trim() || undefined,
    });
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Create Session</Text>
        <Text style={styles.subtitle}>Post a dishwashing session</Text>

        <View style={styles.section}>
          <Text style={styles.label}>Date & Time *</Text>
          <View style={styles.dateTimeRow}>
            <TouchableOpacity
              style={[styles.input, styles.dateButton]}
              onPress={() => setShowDatePicker(true)}
            >
              <Text>{date.toLocaleDateString()}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.input, styles.timeButton]}
              onPress={() => setShowTimePicker(true)}
            >
              <Text>{date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
            </TouchableOpacity>
          </View>

          {showDatePicker && (
            <DateTimePicker
              value={date}
              mode="date"
              display="default"
              onChange={handleDateChange}
              minimumDate={new Date()}
            />
          )}

          {showTimePicker && (
            <DateTimePicker
              value={date}
              mode="time"
              display="default"
              onChange={handleTimeChange}
            />
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Duration (minutes) *</Text>
          <TextInput
            style={styles.input}
            value={duration}
            onChangeText={setDuration}
            keyboardType="numeric"
            placeholder="e.g., 60"
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Approximate Dish Count</Text>
          <TextInput
            style={styles.input}
            value={dishCount}
            onChangeText={setDishCount}
            keyboardType="numeric"
            placeholder="e.g., 20"
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Meal Description</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={mealDescription}
            onChangeText={setMealDescription}
            placeholder="Describe what you'll be serving..."
            multiline
            numberOfLines={3}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Special Instructions</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={specialInstructions}
            onChangeText={setSpecialInstructions}
            placeholder="Any special requirements..."
            multiline
            numberOfLines={3}
          />
        </View>

        <TouchableOpacity
          style={styles.submitButton}
          onPress={handleSubmit}
          disabled={createSessionMutation.isPending}
        >
          <Text style={styles.submitButtonText}>
            {createSessionMutation.isPending ? 'Creating...' : 'Create Session'}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 24,
  },
  section: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  dateTimeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  dateButton: {
    flex: 2,
    justifyContent: 'center',
  },
  timeButton: {
    flex: 1,
    justifyContent: 'center',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  submitButton: {
    backgroundColor: '#e07a5f',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
