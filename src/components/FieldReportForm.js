import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Image, Pressable, Alert, ActivityIndicator } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';

export default function FieldReportForm({ onBack }) {
  const [areaName, setAreaName] = useState('');
  const [description, setDescription] = useState('');
  const [imageUri, setImageUri] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const takePhoto = async () => {
    try {
      const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
      if (permissionResult.granted === false) {
        Alert.alert('Permission Denied', 'Camera access is required to take photo proof.');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setImageUri(result.assets[0].uri);
      }
    } catch (e) {
      console.error('Failed to take photo', e);
      Alert.alert('Error', 'An error occurred while launching the camera.');
    }
  };

  const submitReport = async () => {
    if (!areaName.trim() || !description.trim() || !imageUri) {
      Alert.alert('Missing Fields', 'Please fill in all inputs and capture photographic proof.');
      return;
    }

    setIsSubmitting(true);

    try {
      // Fetch exact GPS values
      let { status } = await Location.requestForegroundPermissionsAsync();
      let currentLoc = null;
      if (status === 'granted') {
        currentLoc = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
      } else {
        Alert.alert('Warning', 'Location permission not granted. Submitting report without exact coordinates.');
      }

      const formData = new FormData();
      formData.append('areaName', areaName);
      formData.append('description', description);
      
      if (currentLoc) {
        formData.append('latitude', String(currentLoc.coords.latitude));
        formData.append('longitude', String(currentLoc.coords.longitude));
      } else {
        formData.append('latitude', '0');
        formData.append('longitude', '0');
      }

      // Attach image reference
      const filename = imageUri.split('/').pop() || 'photo.jpg';
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : `image/jpeg`;

      formData.append('image', {
        uri: imageUri,
        name: filename,
        type,
      });

      // Simulation delay to mimic network request
      await new Promise((resolve) => setTimeout(resolve, 1500));

      Alert.alert('Success', 'Field Report Submitted Successfully!');
      setAreaName('');
      setDescription('');
      setImageUri(null);
      
      if (onBack) {
        onBack();
      }
    } catch (err) {
      console.error(err);
      Alert.alert('Submission Error', 'Failed to dispatch field report data.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.formCard}>
      <View style={styles.formHeaderRow}>
        <Text style={styles.header}>Create Visit Report</Text>
        {onBack && (
          <Pressable style={styles.backButton} onPress={onBack}>
            <Text style={styles.backButtonText}>← Back</Text>
          </Pressable>
        )}
      </View>

      <Text style={styles.label}>Visited Area Name</Text>
      <TextInput
        style={styles.input}
        value={areaName}
        onChangeText={setAreaName}
        placeholder="Enter neighborhood or customer store name"
        placeholderTextColor="#94a3b8"
      />

      <Text style={styles.label}>Notes & Description</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        value={description}
        onChangeText={setDescription}
        placeholder="Describe visit details, issues, or transactions..."
        placeholderTextColor="#94a3b8"
        multiline
        numberOfLines={4}
      />

      <Text style={styles.label}>Visual Verification</Text>
      {imageUri ? (
        <View style={styles.imageContainer}>
          <Image source={{ uri: imageUri }} style={styles.previewImage} />
          <Pressable style={styles.retakeButton} onPress={takePhoto}>
            <Text style={styles.retakeText}>Retake Photo</Text>
          </Pressable>
        </View>
      ) : (
        <Pressable style={styles.cameraPlaceholder} onPress={takePhoto}>
          <Text style={styles.cameraText}>📷 Capture Photo Proof</Text>
        </Pressable>
      )}

      <Pressable
        style={({ pressed }) => [
          styles.submitBtn,
          (isSubmitting || pressed) && styles.submitBtnPressed,
        ]}
        onPress={submitReport}
        disabled={isSubmitting}
      >
        {isSubmitting ? (
          <ActivityIndicator color="#ffffff" size="small" />
        ) : (
          <Text style={styles.submitBtnText}>Submit Report</Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  formCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
    marginVertical: 10,
  },
  formHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  header: {
    fontSize: 18,
    fontWeight: '700',
    color: '#212121',
  },
  backButton: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#E8EAEF',
  },
  backButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#757575',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#212121',
    marginBottom: 16,
    backgroundColor: '#ffffff',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  cameraPlaceholder: {
    height: 120,
    borderWidth: 1,
    borderColor: '#10B981',
    borderStyle: 'dashed',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    backgroundColor: 'rgba(16, 185, 129, 0.02)',
  },
  cameraText: {
    fontSize: 14,
    color: '#10B981',
    fontWeight: '600',
  },
  imageContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  previewImage: {
    width: '100%',
    height: 160,
    borderRadius: 8,
  },
  retakeButton: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  retakeText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  submitBtn: {
    backgroundColor: '#10B981',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtnPressed: {
    backgroundColor: '#048F61',
  },
  submitBtnText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
});
