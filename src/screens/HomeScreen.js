import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, StatusBar, ActivityIndicator } from 'react-native';
import { getStats } from '../services/api';

export default function HomeScreen({ navigation }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    setLoading(true);
    const data = await getStats();
    setStats(data);
    setLoading(false);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor="#FF6B35" />
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.flag}>🇮🇳</Text>
          <Text style={styles.title}>BharatScan</Text>
          <Text style={styles.subtitle}>Indian Product Barcode Scanner</Text>
        </View>

        {loading ? (
          <ActivityIndicator size="large" color="#FF6B35" style={{ marginVertical: 20 }} />
        ) : stats ? (
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>{stats.total_products || 13}</Text>
              <Text style={styles.statLabel}>Products</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>{stats.total_scans || 0}</Text>
              <Text style={styles.statLabel}>Scans</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>5</Text>
              <Text style={styles.statLabel}>Categories</Text>
            </View>
          </View>
        ) : null}

        <TouchableOpacity style={styles.scanButton} onPress={() => navigation.navigate('Scan')}>
          <Text style={styles.scanButtonEmoji}>📷</Text>
          <Text style={styles.scanButtonText}>Scan Barcode</Text>
          <Text style={styles.scanButtonSub}>Point camera at any Indian product</Text>
        </TouchableOpacity>

        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.secondaryButton} onPress={() => navigation.navigate('Upload')}>
            <Text style={styles.secondaryEmoji}>🖼️</Text>
            <Text style={styles.secondaryText}>Upload Photo</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.secondaryButton} onPress={() => navigation.navigate('Manual')}>
            <Text style={styles.secondaryEmoji}>⌨️</Text>
            <Text style={styles.secondaryText}>Enter Barcode</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.historyButton} onPress={() => navigation.navigate('History')}>
          <Text style={styles.historyText}>📋 View Scan History</Text>
        </TouchableOpacity>

        <View style={styles.categories}>
          <Text style={styles.catTitle}>Categories Supported</Text>
          <View style={styles.catRow}>
            <Text style={styles.catItem}>🍽️ Food</Text>
            <Text style={styles.catItem}>💊 Medicine</Text>
            <Text style={styles.catItem}>🌿 Nutraceutical</Text>
          </View>
          <View style={styles.catRow}>
            <Text style={styles.catItem}>🧴 Skincare</Text>
            <Text style={styles.catItem}>💇 Haircare</Text>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FF6B35' },
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  header: { backgroundColor: '#FF6B35', paddingVertical: 30, alignItems: 'center', borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
  flag: { fontSize: 40 },
  title: { fontSize: 32, fontWeight: 'bold', color: 'white', marginTop: 4 },
  subtitle: { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 20, marginHorizontal: 20 },
  statBox: { alignItems: 'center', backgroundColor: 'white', paddingVertical: 12, paddingHorizontal: 20, borderRadius: 12 },
  statNumber: { fontSize: 24, fontWeight: 'bold', color: '#FF6B35' },
  statLabel: { fontSize: 12, color: '#666' },
  scanButton: { backgroundColor: '#FF6B35', marginHorizontal: 20, marginTop: 24, padding: 20, borderRadius: 16, alignItems: 'center' },
  scanButtonEmoji: { fontSize: 36 },
  scanButtonText: { fontSize: 20, fontWeight: 'bold', color: 'white', marginTop: 4 },
  scanButtonSub: { fontSize: 12, color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  buttonRow: { flexDirection: 'row', marginHorizontal: 20, marginTop: 12, gap: 12 },
  secondaryButton: { flex: 1, backgroundColor: 'white', padding: 16, borderRadius: 12, alignItems: 'center', borderWidth: 1, borderColor: '#eee' },
  secondaryEmoji: { fontSize: 24 },
  secondaryText: { fontSize: 14, fontWeight: '600', color: '#333', marginTop: 4 },
  historyButton: { marginHorizontal: 20, marginTop: 12, padding: 14, borderRadius: 12, alignItems: 'center', backgroundColor: 'white', borderWidth: 1, borderColor: '#eee' },
  historyText: { fontSize: 15, color: '#666' },
  categories: { marginHorizontal: 20, marginTop: 20, padding: 16, backgroundColor: 'white', borderRadius: 12 },
  catTitle: { fontSize: 14, fontWeight: 'bold', color: '#333', marginBottom: 8, textAlign: 'center' },
  catRow: { flexDirection: 'row', justifyContent: 'center', gap: 16, marginVertical: 4 },
  catItem: { fontSize: 14, color: '#555' },
});