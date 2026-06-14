import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, Alert, ActivityIndicator } from 'react-native';
import MapView, { Marker, Circle } from 'react-native-maps';
import * as Location from 'expo-location';
import { getDistanceInMeters } from '../utils/distance';

const OFFICE_COORDS = { latitude: 23.7942, longitude: 90.4031 }; // Headquarters Coords
const ALLOWED_RADIUS = 200; // Radius limit in meters

export default function AttendanceRadius() {
  const [location, setLocation] = useState(null);
  const [distance, setDistance] = useState(null);
  const [isInside, setIsInside] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);

  useEffect(() => {
    let subscription = null;

    (async () => {
      try {
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setErrorMsg('Location permission was denied.');
          setLoading(false);
          return;
        }

        // Get initial location
        const currentLoc = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        setLocation(currentLoc);
        const initialDist = getDistanceInMeters(
          currentLoc.coords.latitude,
          currentLoc.coords.longitude,
          OFFICE_COORDS.latitude,
          OFFICE_COORDS.longitude
        );
        setDistance(initialDist);
        setIsInside(initialDist <= ALLOWED_RADIUS);
        setLoading(false);

        // Watch position updates
        subscription = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.Balanced,
            timeInterval: 5000,
            distanceInterval: 5,
          },
          (loc) => {
            setLocation(loc);
            const dist = getDistanceInMeters(
              loc.coords.latitude,
              loc.coords.longitude,
              OFFICE_COORDS.latitude,
              OFFICE_COORDS.longitude
            );
            setDistance(dist);
            setIsInside(dist <= ALLOWED_RADIUS);
          }
        );
      } catch (err) {
        console.error('Location service error:', err);
        setErrorMsg('Failed to acquire location.');
        setLoading(false);
      }
    })();

    return () => {
      if (subscription) {
        subscription.remove();
      }
    };
  }, []);

  const handlePunchIn = () => {
    Alert.alert(
      'Success',
      `Attendance registered successfully!\nDistance: ${distance.toFixed(1)}m from HQ.`
    );
  };

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Workplace Attendance Check</Text>

      {loading ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#10B981" />
          <Text style={styles.loaderText}>Acquiring GPS location...</Text>
        </View>
      ) : errorMsg ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>⚠️ {errorMsg}</Text>
        </View>
      ) : (
        <>
          <View style={styles.mapContainer}>
            <MapView
              style={styles.map}
              initialRegion={{
                latitude: OFFICE_COORDS.latitude,
                longitude: OFFICE_COORDS.longitude,
                latitudeDelta: 0.006,
                longitudeDelta: 0.006,
              }}
            >
              {/* Office Headquarters Marker */}
              <Marker
                coordinate={OFFICE_COORDS}
                title="Office HQ"
                description="Registered Office Location"
                pinColor="#8B5CF6"
              />

              {/* Live Employee Marker */}
              {location && (
                <Marker
                  coordinate={{
                    latitude: location.coords.latitude,
                    longitude: location.coords.longitude,
                  }}
                  title="My Position"
                  pinColor="#10B981"
                />
              )}

              {/* Geofence boundary visual */}
              <Circle
                center={OFFICE_COORDS}
                radius={ALLOWED_RADIUS}
                strokeColor="#10B981"
                fillColor="rgba(16, 185, 129, 0.15)"
                strokeWidth={2}
              />
            </MapView>
          </View>

          <View style={styles.infoContainer}>
            <Text style={styles.distanceLabel}>
              Distance to HQ:{' '}
              <Text style={styles.distanceValue}>
                {distance !== null ? `${distance.toFixed(1)} meters` : 'Calculating...'}
              </Text>
            </Text>
            <Text style={[styles.statusBadge, isInside ? styles.insideBadge : styles.outsideBadge]}>
              {isInside ? 'Within Allowed Radius' : 'Outside Allowed Radius'}
            </Text>
          </View>

          <Pressable
            disabled={!isInside}
            style={({ pressed }) => [
              styles.punchButton,
              !isInside && styles.disabledButton,
              isInside && pressed && styles.pressedButton,
            ]}
            onPress={handlePunchIn}
          >
            <Text style={styles.punchText}>
              {isInside ? 'Punch In Attendance' : 'Out of Range (200m)'}
            </Text>
          </Pressable>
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
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#212121',
    marginBottom: 12,
  },
  loaderContainer: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loaderText: {
    marginTop: 8,
    color: '#757575',
    fontSize: 14,
  },
  errorContainer: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    borderRadius: 12,
  },
  errorText: {
    color: '#DC2626',
    fontSize: 14,
    fontWeight: '600',
  },
  mapContainer: {
    height: 200,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E8EAEF',
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  infoContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
    flexWrap: 'wrap',
    gap: 8,
  },
  distanceLabel: {
    fontSize: 14,
    color: '#757575',
  },
  distanceValue: {
    fontWeight: '700',
    color: '#212121',
  },
  statusBadge: {
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    overflow: 'hidden',
  },
  insideBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    color: '#048F61',
  },
  outsideBadge: {
    backgroundColor: 'rgba(254, 43, 63, 0.1)',
    color: '#FE2B3F',
  },
  punchButton: {
    backgroundColor: '#10B981',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressedButton: {
    backgroundColor: '#048F61',
  },
  disabledButton: {
    backgroundColor: '#cbd5e1',
  },
  punchText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
});
