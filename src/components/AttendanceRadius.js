import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Alert,
  ActivityIndicator,
  TextInput,
  ScrollView,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import { submitAttendanceRequestApi } from '../services/attendanceService';
import {
  getCurrentDateString,
  getCurrentTimeString,
  getGoogleMapsUrl,
  getReadableLocationName,
} from '../utils/attendanceHelper';

export default function AttendanceRadius() {
  const [location, setLocation] = useState(null);
  const [locationName, setLocationName] = useState('');
  const [loadingLocation, setLoadingLocation] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  // Form State matching API payload
  const [entryType, setEntryType] = useState('REMOTE'); // 'REMOTE' | 'OFFICE' | 'FIELD'
  const [actionType, setActionType] = useState('CHECK_IN'); // 'CHECK_IN' | 'CHECK_OUT' | 'BOTH'
  const [reason, setReason] = useState('Working remotely from home');
  const [lastSubmission, setLastSubmission] = useState(null);

  useEffect(() => {
    let subscription = null;

    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setErrorMsg('Location permission was denied. Real GPS is required for attendance.');
          setLoadingLocation(false);
          return;
        }

        const currentLoc = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });
        setLocation(currentLoc);

        const name = await getReadableLocationName(
          currentLoc.coords.latitude,
          currentLoc.coords.longitude
        );
        setLocationName(name);
        setLoadingLocation(false);

        // Keep GPS up to date
        subscription = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.Balanced,
            timeInterval: 15000,
            distanceInterval: 10,
          },
          async (loc) => {
            setLocation(loc);
          }
        );
      } catch (err) {
        console.error('Location error:', err);
        setErrorMsg('Failed to acquire live GPS coordinates.');
        setLoadingLocation(false);
      }
    })();

    return () => {
      if (subscription) {
        subscription.remove();
      }
    };
  }, []);

  const refreshLocation = async () => {
    setLoadingLocation(true);
    try {
      const currentLoc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      setLocation(currentLoc);
      const name = await getReadableLocationName(
        currentLoc.coords.latitude,
        currentLoc.coords.longitude
      );
      setLocationName(name);
    } catch (err) {
      console.error('Refresh GPS error:', err);
    } finally {
      setLoadingLocation(false);
    }
  };

  const handleSubmitAttendance = async () => {
    if (!location) {
      Alert.alert('GPS Required', 'Please wait for GPS coordinates to be acquired.');
      return;
    }

    if (!reason.trim()) {
      Alert.alert('Validation Error', 'Please enter a reason for this attendance request.');
      return;
    }

    setIsSubmitting(true);
    try {
      const now = new Date();
      const dateStr = getCurrentDateString(now);
      const timeStr = getCurrentTimeString(now);
      const lat = location.coords.latitude;
      const lon = location.coords.longitude;
      const resolvedLocationName =
        locationName || (await getReadableLocationName(lat, lon));
      const mapUrl = getGoogleMapsUrl(lat, lon);

      const payload = {
        date: dateStr,
        checkInTime: actionType === 'CHECK_OUT' ? null : timeStr,
        checkOutTime: actionType === 'CHECK_IN' ? null : timeStr,
        entryType,
        reason: reason.trim(),
        activeStatus: true,
        currentLocationName: resolvedLocationName,
        currentLocationUrl: mapUrl,
        latitude: String(lat),
        longitude: String(lon),
      };

      const response = await submitAttendanceRequestApi(payload);

      setLastSubmission({
        time: timeStr,
        date: dateStr,
        type: entryType,
        action: actionType,
        location: resolvedLocationName,
      });

      Alert.alert(
        'Success',
        `Attendance request submitted successfully!\n\nDate: ${dateStr}\nTime: ${timeStr}\nType: ${entryType}\nLocation: ${resolvedLocationName}`
      );
    } catch (err) {
      console.error('Attendance API Error:', err);
      const errorDetail =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        'Failed to connect to attendance API server.';
      Alert.alert('Attendance Submission Failed', errorDetail);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Submit Attendance Request</Text>
        <Pressable onPress={refreshLocation} style={styles.refreshBtn}>
          <Text style={styles.refreshBtnText}>🔄 Refresh GPS</Text>
        </Pressable>
      </View>

      {loadingLocation ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#10B981" />
          <Text style={styles.loaderText}>Acquiring real-time GPS location...</Text>
        </View>
      ) : errorMsg ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>⚠️ {errorMsg}</Text>
        </View>
      ) : (
        <>
          {/* Live Map Preview */}
          <View style={styles.mapContainer}>
            <MapView
              style={styles.map}
              region={{
                latitude: location?.coords?.latitude || 23.8103,
                longitude: location?.coords?.longitude || 90.4125,
                latitudeDelta: 0.008,
                longitudeDelta: 0.008,
              }}
            >
              {location && (
                <Marker
                  coordinate={{
                    latitude: location.coords.latitude,
                    longitude: location.coords.longitude,
                  }}
                  title="Current Location"
                  description={locationName || 'Live GPS Location'}
                  pinColor="#10B981"
                />
              )}
            </MapView>
          </View>

          {/* Location details card */}
          <View style={styles.infoBox}>
            <Text style={styles.infoLabel}>Current Location:</Text>
            <Text style={styles.infoValue}>📍 {locationName || 'Resolving address...'}</Text>
            {location && (
              <Text style={styles.coordsValue}>
                Coordinates: {location.coords.latitude.toFixed(6)}, {location.coords.longitude.toFixed(6)}
              </Text>
            )}
          </View>

          {/* Entry Type Selection */}
          <Text style={styles.sectionLabel}>Entry Type</Text>
          <View style={styles.btnGroup}>
            {['REMOTE', 'OFFICE', 'FIELD'].map((type) => (
              <Pressable
                key={type}
                style={[styles.groupBtn, entryType === type && styles.groupBtnActive]}
                onPress={() => {
                  setEntryType(type);
                  if (type === 'REMOTE') setReason('Working remotely from home');
                  else if (type === 'FIELD') setReason('On-site client field visit');
                  else setReason('Office attendance check-in');
                }}
              >
                <Text
                  style={[styles.groupBtnText, entryType === type && styles.groupBtnTextActive]}
                >
                  {type}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Action Type Selection */}
          <Text style={styles.sectionLabel}>Action Type</Text>
          <View style={styles.btnGroup}>
            {[
              { id: 'CHECK_IN', label: 'Check In' },
              { id: 'CHECK_OUT', label: 'Check Out' },
              { id: 'BOTH', label: 'Check In & Out' },
            ].map((item) => (
              <Pressable
                key={item.id}
                style={[styles.groupBtn, actionType === item.id && styles.groupBtnActive]}
                onPress={() => setActionType(item.id)}
              >
                <Text
                  style={[styles.groupBtnText, actionType === item.id && styles.groupBtnTextActive]}
                >
                  {item.label}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Reason Input */}
          <Text style={styles.sectionLabel}>Reason</Text>
          <TextInput
            style={styles.input}
            value={reason}
            onChangeText={setReason}
            placeholder="Enter reason for attendance..."
            placeholderTextColor="#94a3b8"
            multiline
            numberOfLines={2}
          />

          {/* Submit Button */}
          <Pressable
            disabled={isSubmitting || loadingLocation}
            style={({ pressed }) => [
              styles.submitButton,
              pressed && styles.submitButtonPressed,
              (isSubmitting || loadingLocation) && styles.submitButtonDisabled,
            ]}
            onPress={handleSubmitAttendance}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#ffffff" size="small" />
            ) : (
              <Text style={styles.submitButtonText}>Submit Attendance Request</Text>
            )}
          </Pressable>

          {/* Last submitted summary */}
          {lastSubmission && (
            <View style={styles.lastSubmissionBox}>
              <Text style={styles.lastSubmissionTitle}>✓ Last Attendance Submitted</Text>
              <Text style={styles.lastSubmissionText}>
                {lastSubmission.type} ({lastSubmission.action}) at {lastSubmission.time} on {lastSubmission.date}
              </Text>
            </View>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginVertical: 10,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1e293b',
  },
  refreshBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: '#f1f5f9',
  },
  refreshBtnText: {
    fontSize: 12,
    color: '#475569',
    fontWeight: '600',
  },
  loaderContainer: {
    height: 180,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loaderText: {
    marginTop: 8,
    color: '#64748b',
    fontSize: 13,
  },
  errorContainer: {
    padding: 16,
    backgroundColor: '#fee2e2',
    borderRadius: 12,
    alignItems: 'center',
    marginVertical: 10,
  },
  errorText: {
    color: '#dc2626',
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  mapContainer: {
    height: 160,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  infoBox: {
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 14,
  },
  infoLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748b',
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 4,
  },
  coordsValue: {
    fontSize: 11,
    color: '#64748b',
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 6,
    marginTop: 4,
  },
  btnGroup: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  groupBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
  },
  groupBtnActive: {
    borderColor: '#10B981',
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
  },
  groupBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748b',
  },
  groupBtnTextActive: {
    color: '#10B981',
    fontWeight: '700',
  },
  input: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    color: '#1e293b',
    backgroundColor: '#ffffff',
    marginBottom: 14,
    minHeight: 50,
    textAlignVertical: 'top',
  },
  submitButton: {
    backgroundColor: '#10B981',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonPressed: {
    backgroundColor: '#048F61',
  },
  submitButtonDisabled: {
    backgroundColor: '#cbd5e1',
  },
  submitButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
  lastSubmissionBox: {
    marginTop: 12,
    padding: 10,
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#10B981',
  },
  lastSubmissionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#048F61',
    marginBottom: 2,
  },
  lastSubmissionText: {
    fontSize: 12,
    color: '#334155',
  },
});
