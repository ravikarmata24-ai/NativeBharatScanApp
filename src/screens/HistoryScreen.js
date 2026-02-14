import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { getHistory } from '../services/api';

export default function HistoryScreen({ navigation }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadHistory(); }, []);

  const loadHistory = async () => {
    setLoading(true);
    const data = await getHistory();
    setHistory(Array.isArray(data) ? data : (data?.history || []));
    setLoading(false);
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity style={styles.item} onPress={() => navigation.navigate('Result', { barcode: item.barcode })}>
      <View style={styles.itemLeft}>
        <Text style={styles.itemName}>{item.product_name || item.name || 'Unknown'}</Text>
        <Text style={styles.itemBarcode}>{item.barcode}</Text>
        {item.scanned_at && <Text style={styles.itemDate}>{new Date(item.scanned_at).toLocaleDateString('en-IN')}</Text>}
      </View>
      <Text style={styles.arrow}>›</Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#FF6B35" />
        <Text style={styles.loadingText}>Loading history...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>📋 Scan History</Text>
      {history.length === 0 ? (
        <View style={styles.centered}>
          <Text style={styles.emptyEmoji}>📭</Text>
          <Text style={styles.emptyText}>No scans yet</Text>
          <Text style={styles.emptySubtext}>Scan a product barcode to see it here</Text>
          <TouchableOpacity style={styles.scanButton} onPress={() => navigation.navigate('Scan')}>
            <Text style={styles.scanButtonText}>📷 Start Scanning</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={history}
          renderItem={renderItem}
          keyExtractor={(item, index) => item.id?.toString() || index.toString()}
          contentContainerStyle={styles.list}
          refreshing={loading}
          onRefresh={loadHistory}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  title: { fontSize: 22, fontWeight: 'bold', color: '#1a1a2e', textAlign: 'center', paddingVertical: 16 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  loadingText: { marginTop: 12, color: '#666' },
  emptyEmoji: { fontSize: 64, marginBottom: 16 },
  emptyText: { fontSize: 20, fontWeight: 'bold', color: '#333' },
  emptySubtext: { fontSize: 14, color: '#999', marginTop: 8 },
  scanButton: { backgroundColor: '#FF6B35', paddingHorizontal: 30, paddingVertical: 14, borderRadius: 12, marginTop: 20 },
  scanButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
  list: { paddingHorizontal: 16 },
  item: { backgroundColor: 'white', padding: 16, borderRadius: 12, marginBottom: 10, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#eee' },
  itemLeft: { flex: 1 },
  itemName: { fontSize: 16, fontWeight: '600', color: '#333' },
  itemBarcode: { fontSize: 13, color: '#999', marginTop: 4 },
  itemDate: { fontSize: 12, color: '#bbb', marginTop: 4 },
  arrow: { fontSize: 24, color: '#ccc', marginLeft: 8 },
});