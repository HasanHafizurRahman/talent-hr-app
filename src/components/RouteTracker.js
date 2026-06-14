import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Switch, Pressable } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';

const SIMULATED_PATH = [
  { latitude: 23.7942, longitude: 90.4031 },
  { latitude: 23.7948, longitude: 90.4045 },
  { latitude: 23.7960, longitude: 90.4050 },
  { latitude: 23.7972, longitude: 90.4065 },
];

export default function RouteTracker() {
  const [isTracking, setIsTracking] = useState(true);
  const [route, setRoute] = useState(SIMULATED_PATH);
  const [distanceCovered, setDistanceCovered] = useState(0.8); // simulated km

  const toggleTracking = () => {
    setIsTracking((prev) => !prev);
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Real-Time Route Tracker</Text>
          <Text style={styles.subtitle}>Background streaming service</Text>
        </View>
        <Switch
          trackColor={{ false: '#767577', true: '#10B981' }}
          thumbColor={isTracking ? '#ffffff' : '#f4f3f4'}
          ios_backgroundColor="#3e3e3e"
          onValueChange={toggleTracking}
          value={isTracking}
        />
      </View>

      <View style={styles.mapContainer}>
        <MapView
          style={[styles.map, !isTracking && styles.mutedMap]}
          initialRegion={{
            latitude: 23.7955,
            longitude: 90.4048,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          }}
          scrollEnabled={isTracking}
          zoomEnabled={isTracking}
        >
          {isTracking && (
            <>
              {/* Draw simulated route */}
              <Polyline
                coordinates={route}
                strokeColor="#8B5CF6"
                strokeWidth={4}
              />
              
              {/* Start marker */}
              <Marker
                coordinate={route[0]}
                title="Start Location"
                description="HQ Office Departure"
                pinColor="#10B981"
              />
              
              {/* Current position marker */}
              <Marker
                coordinate={route[route.length - 1]}
                title="Current Position"
                description="Live Position"
                pinColor="#FE2B3F"
              />
            </>
          )}
        </MapView>
        {!isTracking && (
          <View style={styles.overlay}>
            <Text style={styles.overlayText}>Tracking Service Suspended</Text>
          </View>
        )}
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Distance</Text>
          <Text style={styles.statValue}>{isTracking ? `${distanceCovered.toFixed(1)} km` : '--'}</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Status</Text>
          <Text style={[styles.statValue, isTracking ? styles.activeText : styles.inactiveText]}>
            {isTracking ? 'Active' : 'Offline'}
          </Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Battery</Text>
          <Text style={styles.statValue}>Optimal</Text>
        </View>
      </View>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#212121',
  },
  subtitle: {
    fontSize: 12,
    color: '#757575',
    marginTop: 2,
  },
  mapContainer: {
    height: 220,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E8EAEF',
    position: 'relative',
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  mutedMap: {
    opacity: 0.3,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(232, 234, 239, 0.4)',
  },
  overlayText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#757575',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingTop: 10,
    borderTopWidth: 1,
    borderColor: '#E8EAEF',
  },
  statBox: {
    alignItems: 'center',
    flex: 1,
  },
  statLabel: {
    fontSize: 12,
    color: '#757575',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 15,
    fontWeight: '700',
    color: '#212121',
  },
  statDivider: {
    width: 1,
    height: 24,
    backgroundColor: '#E8EAEF',
  },
  activeText: {
    color: '#10B981',
  },
  inactiveText: {
    color: '#FE2B3F',
  },
});
