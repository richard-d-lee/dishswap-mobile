import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert, Image } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { trpc } from '../utils/trpc';

export default function SetupProfileScreen({ navigation }: any) {
  const [userType, setUserType] = useState<'dishwasher' | 'host' | 'both'>('dishwasher');
  const [workRange, setWorkRange] = useState('5');
  const [bio, setBio] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);

  const createDishwasherProfile = trpc.dishwasher.createProfile.useMutation({
    onSuccess: () => {
      Alert.alert('Success', 'Profile created successfully!');
      navigation.navigate('Dashboard');
    },
    onError: (error) => {
      Alert.alert('Error', error.message || 'Failed to create profile');
    },
  });

  const createHostProfile = trpc.host.createProfile.useMutation({
    onSuccess: () => {
      Alert.alert('Success', 'Profile created successfully!');
      navigation.navigate('Dashboard');
    },
    onError: (error) => {
      Alert.alert('Error', error.message || 'Failed to create profile');
    },
  });

  const handlePickImage = () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        maxWidth: 800,
        maxHeight: 800,
        quality: 0.8,
      },
      (response) => {
        if (response.didCancel) {
          return;
        }
        if (response.errorCode) {
          Alert.alert('Error', response.errorMessage || 'Failed to pick image');
          return;
        }
        if (response.assets && response.assets[0]) {
          setPhotoUri(response.assets[0].uri || null);
        }
      }
    );
  };

  const handleSubmit = () => {
    if (!city || !state) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    if (userType === 'dishwasher' || userType === 'both') {
      createDishwasherProfile.mutate({
        workRangeMiles: parseInt(workRange),
        bio: bio || undefined,
        city,
        state,
      });
    }

    if (userType === 'host' || userType === 'both') {
      createHostProfile.mutate({
        bio: bio || undefined,
        city,
        state,
      });
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Set Up Your Profile</Text>
        <Text style={styles.subtitle}>Choose your role and complete your profile</Text>

        <View style={styles.section}>
          <Text style={styles.label}>I want to be a:</Text>
          <View style={styles.buttonGroup}>
            <TouchableOpacity
              style={[styles.typeButton, userType === 'dishwasher' && styles.typeButtonActive]}
              onPress={() => setUserType('dishwasher')}
            >
              <Text style={[styles.typeButtonText, userType === 'dishwasher' && styles.typeButtonTextActive]}>
                Dishwasher
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.typeButton, userType === 'host' && styles.typeButtonActive]}
              onPress={() => setUserType('host')}
            >
              <Text style={[styles.typeButtonText, userType === 'host' && styles.typeButtonTextActive]}>
                Host
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.typeButton, userType === 'both' && styles.typeButtonActive]}
              onPress={() => setUserType('both')}
            >
              <Text style={[styles.typeButtonText, userType === 'both' && styles.typeButtonTextActive]}>
                Both
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {(userType === 'dishwasher' || userType === 'both') && (
          <View style={styles.section}>
            <Text style={styles.label}>Work Range (miles)</Text>
            <TextInput
              style={styles.input}
              value={workRange}
              onChangeText={setWorkRange}
              keyboardType="numeric"
              placeholder="e.g., 5"
            />
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.label}>City *</Text>
          <TextInput
            style={styles.input}
            value={city}
            onChangeText={setCity}
            placeholder="Enter your city"
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>State *</Text>
          <TextInput
            style={styles.input}
            value={state}
            onChangeText={setState}
            placeholder="Enter your state"
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Profile Photo (Optional)</Text>
          <TouchableOpacity style={styles.photoButton} onPress={handlePickImage}>
            {photoUri ? (
              <Image source={{ uri: photoUri }} style={styles.photoPreview} />
            ) : (
              <View style={styles.photoPlaceholder}>
                <Text style={styles.photoPlaceholderText}>Tap to add photo</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Bio (Optional)</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={bio}
            onChangeText={setBio}
            placeholder="Tell us about yourself..."
            multiline
            numberOfLines={4}
          />
        </View>

        <TouchableOpacity
          style={styles.submitButton}
          onPress={handleSubmit}
          disabled={createDishwasherProfile.isPending || createHostProfile.isPending}
        >
          <Text style={styles.submitButtonText}>
            {createDishwasherProfile.isPending || createHostProfile.isPending
              ? 'Creating Profile...'
              : 'Create Profile'}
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
  buttonGroup: {
    flexDirection: 'row',
    gap: 8,
  },
  typeButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  typeButtonActive: {
    borderColor: '#e07a5f',
    backgroundColor: '#e07a5f',
  },
  typeButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  typeButtonTextActive: {
    color: '#fff',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  photoButton: {
    width: 120,
    height: 120,
    borderRadius: 60,
    overflow: 'hidden',
  },
  photoPreview: {
    width: '100%',
    height: '100%',
  },
  photoPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#e0e0e0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoPlaceholderText: {
    color: '#666',
    fontSize: 12,
    textAlign: 'center',
  },
  textArea: {
    height: 100,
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
