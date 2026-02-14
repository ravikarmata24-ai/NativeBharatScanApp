import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Image,
  ActivityIndicator, Alert, Dimensions, TextInput, ScrollView
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { scanImage } from '../services/api';

const { width } = Dimensions.get('window');

export default function UploadScreen({ navigation }) {
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [manualBarcode, setManualBarcode] = useState('');
  const [scanFailed, setScanFailed] = useState(false);

  const pickImage = async (fromCamera) => {
    let result;
    if (fromCamera) {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Permission needed', 'Camera permission is required');
        return;
      }
      result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        quality: 1,
      });
    } else {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Permission needed', 'Photo library permission is required');
        return;
      }
      result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 1,
      });
    }

    if (!result.canceled && result.assets && result.assets.length > 0) {
      const selectedImage = result.assets[0];
      setImage(selectedImage.uri);
      setScanFailed(false);
      processImage(selectedImage.uri);
    }
  };

  const processImage = async (imageUri) => {
    setLoading(true);
    setScanFailed(false);

    try {
      // Try server-side scanning
      const result = await scanImage(imageUri);

      if (result && result.barcode) {
        navigation.navigate('Result', { barcode: result.barcode });
        setLoading(false);
        return;
      }
      if (result && result.product && result.product.barcode) {
        navigation.navigate('Result', { barcode: result.product.barcode });
        setLoading(false);
        return;
      }
    } catch (error) {
      console.log('Server scan error:', error.message);
    }

    // Scan failed - show manual entry option
    setScanFailed(true);
    setLoading(false);
  };

  const handleManualSubmit = () => {
    const trimmed = manualBarcode.trim();
    if (!trimmed) {
      Alert.alert('Error', 'Please enter the barcode number');
      return;
    }
    if (!/^\d+$/.test(trimmed)) {
      Alert.alert('Error', 'Barcode should contain only numbers');
      return;
    }
    navigation.navigate('Result', { barcode: trimmed });
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>🖼️ Upload Barcode Photo</Text>
      <Text style={styles.subtitle}>For best results, use the live camera scanner instead!</Text>

      {/* Recommend Camera Scanner */}
      <TouchableOpacity
        style={styles.recommendButton}
        onPress={() => navigation.navigate('Scan')}
      >
        <Text style={styles.recommendEmoji}>📷</Text>
        <Text style={styles.recommendText}>Use Live Camera Scanner</Text>
        <Text style={styles.recommendSub}>Fastest and most reliable method</Text>
      </TouchableOpacity>

      {/* Divider */}
      <View style={styles.divider}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>OR upload a photo</Text>
        <View style={styles.dividerLine} />
      </View>

      {image ? (
        <View style={styles.previewContainer}>
          <Image source={{ uri: image }} style={styles.preview} />
          {loading && (
            <View style={styles.loadingOverlay}>
              <ActivityIndicator size="large" color="#FF6B35" />
              <Text style={styles.loadingText}>Trying to scan...</Text>
            </View>
          )}
        </View>
      ) : null}

      {/* Scan Failed - Show manual entry */}
      {scanFailed && (
        <View style={styles.failedBox}>
          <Text style={styles.failedTitle}>📝 Enter Barcode Manually</Text>
          <Text style={styles.failedText}>
            Look at the product and type the numbers printed below the barcode lines.
          </Text>
          <TextInput
            style={styles.manualInput}
            placeholder="Type barcode number here"
            placeholderTextColor="#999"
            value={manualBarcode}
            onChangeText={setManualBarcode}
            keyboardType="numeric"
            maxLength={20}
          />
          <TouchableOpacity
            style={[styles.lookupButton, !manualBarcode.trim() && { opacity: 0.5 }]}
            onPress={handleManualSubmit}
            disabled={!manualBarcode.trim()}
          >
            <Text style={styles.lookupButtonText}>🔍 Look Up This Barcode</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.button} onPress={() => pickImage(true)} disabled={loading}>
          <Text style={styles.buttonText}>📸 Take Close-Up Photo of Barcode</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.button, styles.buttonOutline]} onPress={() => pickImage(false)} disabled={loading}>
          <Text style={[styles.buttonText, styles.buttonOutlineText]}>🖼️ Choose from Gallery</Text>
        </TouchableOpacity>

        {image && !loading && (
          <TouchableOpacity
            style={[styles.button, styles.buttonGray]}
            onPress={() => { setImage(null); setScanFailed(false); setManualBarcode(''); }}
          >
            <Text style={styles.buttonText}>🔄 Clear and Try Again</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.tipsBox}>
        <Text style={styles.tipsTitle}>💡 Why live camera is better:</Text>
        <Text style={styles.tipItem}>• Camera scanner detects barcodes instantly</Text>
        <Text style={styles.tipItem}>• No need to take a photo first</Text>
        <Text style={styles.tipItem}>• Works with any angle and distance</Text>
        <Text style={styles.tipItem}>• Just point and it reads automatically!</Text>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f8f9fa' },
  title: { fontSize: 22, fontWeight: 'bold', color: '#1a1a2e', textAlign: 'center' },
  subtitle: { fontSize: 14, color: '#666', textAlign: 'center', marginTop: 8, marginBottom: 16 },
  recommendButton: { backgroundColor: '#198754', padding: 20, borderRadius: 16, alignItems: 'center', marginBottom: 16 },
  recommendEmoji: { fontSize: 36 },
  recommendText: { fontSize: 18, fontWeight: 'bold', color: 'white', marginTop: 4 },
  recommendSub: { fontSize: 12, color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 16 },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#ddd' },
  dividerText: { marginHorizontal: 12, color: '#999', fontSize: 13 },
  previewContainer: { alignItems: 'center', marginBottom: 16 },
  preview: { width: width * 0.85, height: 200, borderRadius: 12, resizeMode: 'contain', backgroundColor: '#eee' },
  loadingOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.8)', borderRadius: 12 },
  loadingText: { marginTop: 10, color: '#FF6B35', fontWeight: '600' },
  failedBox: { backgroundColor: '#fff3cd', padding: 16, borderRadius: 12, marginBottom: 16, borderLeftWidth: 4, borderLeftColor: '#FF6B35' },
  failedTitle: { fontSize: 17, fontWeight: 'bold', color: '#333', marginBottom: 8 },
  failedText: { fontSize: 13, color: '#666', marginBottom: 12 },
  manualInput: { backgroundColor: 'white', borderWidth: 2, borderColor: '#ddd', borderRadius: 10, padding: 14, fontSize: 20, textAlign: 'center', letterSpacing: 2, fontWeight: '600', color: '#333', marginBottom: 10 },
  lookupButton: { backgroundColor: '#FF6B35', padding: 14, borderRadius: 12, alignItems: 'center' },
  lookupButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
  buttonContainer: { gap: 12 },
  button: { backgroundColor: '#FF6B35', padding: 16, borderRadius: 12, alignItems: 'center' },
  buttonOutline: { backgroundColor: 'white', borderWidth: 2, borderColor: '#FF6B35' },
  buttonGray: { backgroundColor: '#6c757d' },
  buttonText: { fontSize: 15, fontWeight: 'bold', color: 'white' },
  buttonOutlineText: { color: '#FF6B35' },
  tipsBox: { marginTop: 20, backgroundColor: 'white', padding: 16, borderRadius: 12, borderLeftWidth: 4, borderLeftColor: '#198754' },
  tipsTitle: { fontWeight: 'bold', marginBottom: 8, color: '#333' },
  tipItem: { color: '#555', marginVertical: 2, fontSize: 13 },
});