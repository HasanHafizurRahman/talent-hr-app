import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/authSlice';
import AttendanceRadius from '../components/AttendanceRadius';
import RouteTracker from '../components/RouteTracker';
import FieldReportForm from '../components/FieldReportForm';

export default function DashboardScreen() {
  const dispatch = useDispatch();
  const [currentView, setCurrentView] = useState('dashboard'); // 'dashboard' | 'report'

  const handleLogout = () => {
    dispatch(logout());
  };

  if (currentView === 'report') {
    return (
      <SafeAreaView style={styles.safeArea}>
        <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
          <FieldReportForm onBack={() => setCurrentView('dashboard')} />
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        {/* Header Section */}
        <View style={styles.header}>
          <View style={styles.profileRow}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>JD</Text>
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.greeting}>Hello, John Doe</Text>
              <Text style={styles.role}>Field Executive</Text>
            </View>
          </View>
          <Pressable style={styles.logoutBtn} onPress={handleLogout}>
            <Text style={styles.logoutText}>Logout</Text>
          </Pressable>
        </View>

        {/* Live Attendance Module */}
        <AttendanceRadius />

        {/* Live Route Tracking Module */}
        <RouteTracker />

        {/* Quick Actions Grid */}
        <Text style={styles.sectionHeader}>Quick Operations</Text>
        <View style={styles.grid}>
          <Pressable
            style={styles.gridItem}
            onPress={() => setCurrentView('report')}
          >
            <View style={[styles.iconWrapper, { backgroundColor: 'rgba(16, 185, 129, 0.1)' }]}>
              <Text style={styles.gridIcon}>📝</Text>
            </View>
            <Text style={styles.gridTitle}>Submit Report</Text>
            <Text style={styles.gridDesc}>Submit daily logs and photos</Text>
          </Pressable>

          <Pressable
            style={styles.gridItem}
            onPress={() => setCurrentView('dashboard')} // stays on dashboard to see RouteTracker map
          >
            <View style={[styles.iconWrapper, { backgroundColor: 'rgba(139, 92, 246, 0.1)' }]}>
              <Text style={styles.gridIcon}>🗺️</Text>
            </View>
            <Text style={styles.gridTitle}>View Route Map</Text>
            <Text style={styles.gridDesc}>Track completed path</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 36,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderColor: '#E8EAEF',
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#8B5CF6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  profileInfo: {
    marginLeft: 12,
  },
  greeting: {
    fontSize: 16,
    fontWeight: '700',
    color: '#212121',
  },
  role: {
    fontSize: 12,
    color: '#757575',
    marginTop: 2,
  },
  logoutBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FE2B3F',
  },
  logoutText: {
    color: '#FE2B3F',
    fontSize: 13,
    fontWeight: '700',
  },
  sectionHeader: {
    fontSize: 16,
    fontWeight: '700',
    color: '#212121',
    marginTop: 16,
    marginBottom: 10,
  },
  grid: {
    flexDirection: 'row',
    gap: 12,
  },
  gridItem: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 14,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  iconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  gridIcon: {
    fontSize: 20,
  },
  gridTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#212121',
  },
  gridDesc: {
    fontSize: 11,
    color: '#757575',
    marginTop: 4,
  },
});
