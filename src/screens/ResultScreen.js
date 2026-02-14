import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity, SafeAreaView } from 'react-native';
import { getProduct } from '../services/api';
import ProductCard from '../components/ProductCard';

export default function ResultScreen({ route, navigation }) {
  const { barcode } = route.params;
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => { fetchProduct(); }, [barcode]);

  const fetchProduct = async () => {
    setLoading(true);
    setError(null);
    setStatusMessage('Searching Open Food Facts...');

    try {
      const data = await getProduct(barcode);

      if (data && data.product) {
        setProduct(data.product);
      } else if (data && data.name) {
        setProduct(data);
      } else {
        setError('Product not found. This barcode is not in our database or Open Food Facts.');
      }
    } catch (err) {
      console.log('Fetch error:', err);
      setError('Network error. Please check your internet connection and try again.');
    }

    setLoading(false);
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#FF6B35" />
        <Text style={styles.loadingText}>Looking up barcode...</Text>
        <Text style={styles.barcodeText}>{barcode}</Text>
        <Text style={styles.subText}>{statusMessage}</Text>
        <Text style={styles.subText}>This may take a few seconds...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorEmoji}>🔍</Text>
        <Text style={styles.errorTitle}>Product Not Found</Text>
        <Text style={styles.errorBarcode}>Barcode: {barcode}</Text>
        <Text style={styles.errorText}>{error}</Text>

        <View style={styles.errorButtons}>
          <TouchableOpacity style={styles.retryButton} onPress={fetchProduct}>
            <Text style={styles.retryText}>🔄 Retry Search</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.scanAgainButton} onPress={() => navigation.navigate('Scan')}>
            <Text style={styles.scanAgainText}>📷 Scan Different Product</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.manualButton} onPress={() => navigation.navigate('Manual')}>
            <Text style={styles.manualText}>⌨️ Try Manual Entry</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.homeButton} onPress={() => navigation.navigate('Home')}>
            <Text style={styles.homeText}>🏠 Go Home</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>💡 Why not found?</Text>
          <Text style={styles.infoText}>• Product may not be in Open Food Facts database yet</Text>
          <Text style={styles.infoText}>• Many Indian products are not listed internationally</Text>
          <Text style={styles.infoText}>• We have 13 pre-loaded Indian products in manual entry</Text>
          <Text style={styles.infoText}>• Try scanning a different product</Text>
        </View>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ProductCard product={product} />
      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.bottomButton} onPress={() => navigation.navigate('Scan')}>
          <Text style={styles.bottomButtonText}>📷 Scan Another Product</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 30, backgroundColor: '#f8f9fa' },
  loadingText: { marginTop: 16, fontSize: 18, color: '#333', fontWeight: '600' },
  barcodeText: { marginTop: 8, fontSize: 16, color: '#666', backgroundColor: '#eee', padding: 8, borderRadius: 6 },
  subText: { marginTop: 8, fontSize: 13, color: '#999' },
  errorEmoji: { fontSize: 64, marginBottom: 12 },
  errorTitle: { fontSize: 22, fontWeight: 'bold', color: '#333' },
  errorBarcode: { fontSize: 14, color: '#666', marginTop: 8, backgroundColor: '#eee', padding: 8, borderRadius: 6 },
  errorText: { fontSize: 14, color: '#999', marginTop: 12, textAlign: 'center', lineHeight: 20 },
  errorButtons: { marginTop: 24, gap: 10, width: '100%' },
  retryButton: { backgroundColor: '#FF6B35', padding: 14, borderRadius: 12, alignItems: 'center' },
  retryText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
  scanAgainButton: { backgroundColor: 'white', padding: 14, borderRadius: 12, alignItems: 'center', borderWidth: 2, borderColor: '#FF6B35' },
  scanAgainText: { color: '#FF6B35', fontSize: 16, fontWeight: 'bold' },
  manualButton: { backgroundColor: 'white', padding: 14, borderRadius: 12, alignItems: 'center', borderWidth: 2, borderColor: '#198754' },
  manualText: { color: '#198754', fontSize: 16, fontWeight: 'bold' },
  homeButton: { padding: 14, alignItems: 'center' },
  homeText: { color: '#666', fontSize: 16 },
  infoBox: { marginTop: 20, backgroundColor: '#e8f4fd', padding: 16, borderRadius: 12, width: '100%', borderLeftWidth: 4, borderLeftColor: '#0d6efd' },
  infoTitle: { fontWeight: 'bold', color: '#0d6efd', marginBottom: 8 },
  infoText: { fontSize: 13, color: '#555', marginVertical: 2 },
  bottomBar: { padding: 16, borderTopWidth: 1, borderTopColor: '#eee', backgroundColor: 'white' },
  bottomButton: { backgroundColor: '#FF6B35', padding: 14, borderRadius: 12, alignItems: 'center' },
  bottomButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
});