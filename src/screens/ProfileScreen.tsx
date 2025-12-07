import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../contexts/AuthContext';
import { trpc } from '../utils/trpc';
import { COLORS } from '../constants/config';

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const [uploading, setUploading] = useState(false);

  const { data: dishwasherProfile } = trpc.dishwasher.getProfile.useQuery(undefined, {
    enabled: !!user && (user.userType === 'dishwasher' || user.userType === 'both'),
  });

  const { data: hostProfile } = trpc.host.getProfile.useQuery(undefined, {
    enabled: !!user && (user.userType === 'host' || user.userType === 'both'),
  });

  const { data: photos } = trpc.users.getPhotos.useQuery();
  const { data: allergies } = trpc.allergies.getUserAllergies.useQuery();
  const { data: ratings } = trpc.ratings.getByUser.useQuery(
    { userId: user?.id || 0 },
    { enabled: !!user }
  );

  const uploadPhotoMutation = trpc.users.uploadPhoto.useMutation({
    onSuccess: () => {
      Alert.alert('Success', 'Photo uploaded successfully');
      setUploading(false);
    },
    onError: (error) => {
      Alert.alert('Error', 'Failed to upload photo');
      setUploading(false);
    },
  });

  const handlePickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please grant camera roll permissions');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setUploading(true);
      const asset = result.assets[0];
      
      // Convert to base64
      const response = await fetch(asset.uri);
      const blob = await response.blob();
      const reader = new FileReader();
      
      reader.onloadend = () => {
        const base64data = reader.result as string;
        const base64 = base64data.split(',')[1];
        
        uploadPhotoMutation.mutate({
          photoData: base64,
          isPrimary: !photos || photos.length === 0,
        });
      };
      
      reader.readAsDataURL(blob);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: logout },
      ]
    );
  };

  const averageRating = ratings && ratings.length > 0
    ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length
    : 0;

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Profile</Text>
        <TouchableOpacity onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={24} color={COLORS.text} />
        </TouchableOpacity>
      </View>

      {/* Profile Photo */}
      <View style={styles.photoSection}>
        <TouchableOpacity onPress={handlePickImage} disabled={uploading}>
          <View style={styles.photoContainer}>
            {user?.profilePhotoUrl ? (
              <Image source={{ uri: user.profilePhotoUrl }} style={styles.photo} />
            ) : (
              <View style={styles.photoPlaceholder}>
                <Ionicons name="person" size={60} color={COLORS.textSecondary} />
              </View>
            )}
            <View style={styles.photoEditBadge}>
              <Ionicons name="camera" size={16} color="#FFFFFF" />
            </View>
          </View>
        </TouchableOpacity>
        <Text style={styles.userName}>{user?.name || 'User'}</Text>
        <Text style={styles.userEmail}>{user?.email}</Text>
        
        {/* Rating */}
        {averageRating > 0 && (
          <View style={styles.ratingContainer}>
            <Ionicons name="star" size={20} color="#FFB800" />
            <Text style={styles.ratingText}>{averageRating.toFixed(1)}</Text>
            <Text style={styles.ratingCount}>({ratings?.length} reviews)</Text>
          </View>
        )}
      </View>

      {/* User Type Badge */}
      <View style={styles.section}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{user?.userType?.toUpperCase() || 'NOT SET'}</Text>
        </View>
      </View>

      {/* Stats */}
      <View style={styles.statsSection}>
        {dishwasherProfile && (
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{dishwasherProfile.totalDishesDone}</Text>
            <Text style={styles.statLabel}>Dishes Done</Text>
          </View>
        )}
        {hostProfile && (
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{hostProfile.totalSessionsHosted}</Text>
            <Text style={styles.statLabel}>Sessions Hosted</Text>
          </View>
        )}
      </View>

      {/* Profile Details */}
      {dishwasherProfile && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Dishwasher Profile</Text>
          <View style={styles.detailCard}>
            <View style={styles.detailRow}>
              <Ionicons name="location-outline" size={20} color={COLORS.textSecondary} />
              <Text style={styles.detailText}>
                {dishwasherProfile.city}, {dishwasherProfile.state}
              </Text>
            </View>
            <View style={styles.detailRow}>
              <Ionicons name="navigate-outline" size={20} color={COLORS.textSecondary} />
              <Text style={styles.detailText}>
                Work range: {dishwasherProfile.workRangeKm} km
              </Text>
            </View>
            <View style={styles.detailRow}>
              <Ionicons name="time-outline" size={20} color={COLORS.textSecondary} />
              <Text style={styles.detailText}>
                Experience: {dishwasherProfile.experienceYears} years
              </Text>
            </View>
            <View style={styles.detailRow}>
              <Ionicons 
                name={dishwasherProfile.isAvailable ? "checkmark-circle" : "close-circle"} 
                size={20} 
                color={dishwasherProfile.isAvailable ? COLORS.success : COLORS.error} 
              />
              <Text style={styles.detailText}>
                {dishwasherProfile.isAvailable ? 'Available' : 'Not Available'}
              </Text>
            </View>
          </View>
        </View>
      )}

      {hostProfile && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Host Profile</Text>
          <View style={styles.detailCard}>
            <View style={styles.detailRow}>
              <Ionicons name="home-outline" size={20} color={COLORS.textSecondary} />
              <Text style={styles.detailText}>
                {hostProfile.city}, {hostProfile.state}
              </Text>
            </View>
            <View style={styles.detailRow}>
              <Ionicons name="restaurant-outline" size={20} color={COLORS.textSecondary} />
              <Text style={styles.detailText}>
                Typical dishes: {hostProfile.typicalDishCount}
              </Text>
            </View>
            <View style={styles.detailRow}>
              <Ionicons name="resize-outline" size={20} color={COLORS.textSecondary} />
              <Text style={styles.detailText}>
                Kitchen: {hostProfile.kitchenSize}
              </Text>
            </View>
            {hostProfile.hasDishwasherMachine && (
              <View style={styles.detailRow}>
                <Ionicons name="checkmark-circle" size={20} color={COLORS.success} />
                <Text style={styles.detailText}>Has dishwasher machine</Text>
              </View>
            )}
          </View>
        </View>
      )}

      {/* Allergies */}
      {allergies && allergies.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Allergies</Text>
          <View style={styles.tagContainer}>
            {allergies.map((allergy) => (
              <View key={allergy.id} style={styles.tag}>
                <Text style={styles.tagText}>{allergy.allergy.name}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Bio */}
      {user?.bio && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          <Text style={styles.bioText}>{user.bio}</Text>
        </View>
      )}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  photoSection: {
    alignItems: 'center',
    padding: 30,
    backgroundColor: '#FFFFFF',
  },
  photoContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  photo: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  photoPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: `${COLORS.primary}15`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoEditBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 16,
    color: COLORS.textSecondary,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  ratingText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginLeft: 6,
  },
  ratingCount: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginLeft: 6,
  },
  section: {
    padding: 20,
  },
  badge: {
    alignSelf: 'center',
    backgroundColor: `${COLORS.primary}15`,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  badgeText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  statsSection: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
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
    paddingVertical: 8,
  },
  detailText: {
    fontSize: 16,
    color: COLORS.text,
    marginLeft: 12,
  },
  tagContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    backgroundColor: `${COLORS.error}15`,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  tagText: {
    fontSize: 14,
    color: COLORS.error,
    fontWeight: '500',
  },
  bioText: {
    fontSize: 16,
    color: COLORS.text,
    lineHeight: 24,
  },
});
