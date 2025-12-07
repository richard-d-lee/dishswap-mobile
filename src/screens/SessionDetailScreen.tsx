import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { useAuth } from '../contexts/AuthContext';
import { trpc } from '../utils/trpc';
import { COLORS } from '../constants/config';
import { RootStackParamList } from '../navigation/AppNavigator';

type SessionDetailRouteProp = RouteProp<RootStackParamList, 'SessionDetail'>;

export default function SessionDetailScreen() {
  const route = useRoute<SessionDetailRouteProp>();
  const navigation = useNavigation();
  const { user } = useAuth();
  const { sessionId } = route.params;

  const { data: session, isLoading } = trpc.sessions.getById.useQuery({ id: sessionId });
  const utils = trpc.useUtils();

  const applyMutation = trpc.sessions.applyForSession.useMutation({
    onSuccess: () => {
      Alert.alert('Success', 'Application submitted successfully!');
      utils.sessions.getById.invalidate({ id: sessionId });
      navigation.goBack();
    },
    onError: (error) => {
      Alert.alert('Error', error.message || 'Failed to apply for session');
    },
  });

  const cancelMutation = trpc.sessions.cancelSession.useMutation({
    onSuccess: () => {
      Alert.alert('Success', 'Session cancelled');
      utils.sessions.getById.invalidate({ id: sessionId });
      navigation.goBack();
    },
    onError: (error) => {
      Alert.alert('Error', error.message || 'Failed to cancel session');
    },
  });

  const handleApply = () => {
    Alert.alert(
      'Apply for Session',
      'Are you sure you want to apply for this dishwashing session?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Apply',
          onPress: () => applyMutation.mutate({ sessionId }),
        },
      ]
    );
  };

  const handleCancel = () => {
    Alert.alert(
      'Cancel Session',
      'Are you sure you want to cancel this session?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: () => cancelMutation.mutate({ sessionId }),
        },
      ]
    );
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading session details...</Text>
      </View>
    );
  }

  if (!session) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={64} color={COLORS.error} />
        <Text style={styles.errorText}>Session not found</Text>
      </View>
    );
  }

  const isHost = session.hostId === user?.id;
  const canApply = !isHost && session.status === 'open' && !session.dishwasherId;

  return (
    <ScrollView style={styles.container}>
      {/* Header Card */}
      <View style={styles.headerCard}>
        <View style={styles.statusContainer}>
          <View style={[
            styles.statusBadge,
            { backgroundColor: session.status === 'open' ? `${COLORS.success}15` : `${COLORS.primary}15` }
          ]}>
            <Text style={[
              styles.statusText,
              { color: session.status === 'open' ? COLORS.success : COLORS.primary }
            ]}>
              {session.status.toUpperCase()}
            </Text>
          </View>
        </View>

        <Text style={styles.mealTitle}>{session.mealDescription || 'Dishwashing Session'}</Text>
        
        <View style={styles.dateTimeContainer}>
          <View style={styles.dateTimeRow}>
            <Ionicons name="calendar" size={20} color={COLORS.primary} />
            <Text style={styles.dateTimeText}>{formatDate(session.scheduledDate)}</Text>
          </View>
          <View style={styles.dateTimeRow}>
            <Ionicons name="time" size={20} color={COLORS.primary} />
            <Text style={styles.dateTimeText}>{formatTime(session.scheduledDate)}</Text>
          </View>
        </View>
      </View>

      {/* Session Details */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Session Details</Text>
        
        <View style={styles.detailCard}>
          <View style={styles.detailRow}>
            <Ionicons name="time-outline" size={20} color={COLORS.textSecondary} />
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Duration</Text>
              <Text style={styles.detailValue}>~{session.estimatedDurationMinutes} minutes</Text>
            </View>
          </View>

          {session.dishCount && (
            <View style={styles.detailRow}>
              <Ionicons name="restaurant-outline" size={20} color={COLORS.textSecondary} />
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Dishes</Text>
                <Text style={styles.detailValue}>~{session.dishCount} items</Text>
              </View>
            </View>
          )}

          {session.cuisineType && (
            <View style={styles.detailRow}>
              <Ionicons name="fast-food-outline" size={20} color={COLORS.textSecondary} />
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Cuisine</Text>
                <Text style={styles.detailValue}>{session.cuisineType}</Text>
              </View>
            </View>
          )}

          {session.difficultyLevel && (
            <View style={styles.detailRow}>
              <Ionicons name="bar-chart-outline" size={20} color={COLORS.textSecondary} />
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Difficulty</Text>
                <Text style={styles.detailValue}>{session.difficultyLevel}</Text>
              </View>
            </View>
          )}
        </View>
      </View>

      {/* Special Instructions */}
      {session.specialInstructions && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Special Instructions</Text>
          <View style={styles.instructionsCard}>
            <Text style={styles.instructionsText}>{session.specialInstructions}</Text>
          </View>
        </View>
      )}

      {/* Location */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Location</Text>
        <View style={styles.locationCard}>
          <Ionicons name="location" size={24} color={COLORS.primary} />
          <Text style={styles.locationText}>Location details available after confirmation</Text>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionSection}>
        {canApply && (
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handleApply}
            disabled={applyMutation.isLoading}
          >
            <Text style={styles.primaryButtonText}>
              {applyMutation.isLoading ? 'Applying...' : 'Apply for Session'}
            </Text>
          </TouchableOpacity>
        )}

        {isHost && session.status !== 'cancelled' && (
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={handleCancel}
            disabled={cancelMutation.isLoading}
          >
            <Text style={styles.secondaryButtonText}>
              {cancelMutation.isLoading ? 'Cancelling...' : 'Cancel Session'}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  loadingText: {
    fontSize: 16,
    color: COLORS.textSecondary,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    padding: 40,
  },
  errorText: {
    fontSize: 18,
    color: COLORS.error,
    marginTop: 16,
  },
  headerCard: {
    backgroundColor: '#FFFFFF',
    padding: 24,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  statusContainer: {
    marginBottom: 16,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  mealTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 16,
  },
  dateTimeContainer: {
    gap: 8,
  },
  dateTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateTimeText: {
    fontSize: 16,
    color: COLORS.text,
    marginLeft: 12,
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 12,
  },
  detailCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  detailContent: {
    marginLeft: 12,
    flex: 1,
  },
  detailLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 16,
    color: COLORS.text,
    fontWeight: '500',
  },
  instructionsCard: {
    backgroundColor: `${COLORS.primary}08`,
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
  },
  instructionsText: {
    fontSize: 16,
    color: COLORS.text,
    lineHeight: 24,
  },
  locationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  locationText: {
    fontSize: 16,
    color: COLORS.text,
    marginLeft: 12,
    flex: 1,
  },
  actionSection: {
    padding: 20,
    gap: 12,
  },
  primaryButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  secondaryButton: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.error,
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.error,
  },
});
