import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';

const SAMPLE_PRODUCTS = [
  { barcode: '8901058851854', name: 'Parle-G Gold', emoji: '🍪' },
  { barcode: '8901262150255', name: 'Maggi Noodles', emoji: '🍜' },
  { barcode: '8901030793424', name: 'Amul Taaza Milk', emoji: '🥛' },
  { barcode: '8901499011022', name: "Haldiram's Bhujia", emoji: '🥨' },
  { barcode: '8901790753456', name: 'Crocin Advance', emoji: '💊' },
  { barcode: '8901790757123', name: 'Dolo 650mg', emoji: '💊' },
  { barcode: '8901790789456', name: 'Azithral 500mg', emoji: '💊' },
  { barcode: '8901689152012', name: 'Himalaya Ashvagandha', emoji: '🌿' },
  { barcode: '8901689157891', name: 'Dabur Chyawanprash', emoji: '🌿' },
  { barcode: '8901030697289', name: 'Lakme Sun Expert', emoji: '🧴' },
  { barcode: '8906009540115', name: 'Mamaearth Face Wash', emoji: '🧴' },
  { barcode: '8901030718960', name: 'Dove Shampoo', emoji: '💇' },
  { barcode: '8904245700577', name: 'Biotique Shampoo', emoji: '💇' },
];

export default function ManualScreen({ navigation }) {
  const [barcode, setBarcode] = useState('');

  const handleSubmit = () => {
    const trimmed = barcode.trim();
    if (!trimmed) { Alert.alert('Error', 'Please enter a barcode number'); return; }
    if (!/^\d+$/.test(trimmed)) { Alert.alert('Error', 'Barcode should contain only numbers'); return; }
    navigation.navigate('Result', { barcode: trimmed });
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>⌨️ Enter Barcode Manually</Text>
      <Text style={styles.subtitle}>Type the barcode number printed below the barcode lines</Text>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="e.g., 8901058851854"
          placeholderTextColor="#999"
          value={barcode}
          onChangeText={setBarcode}
          keyboardType="numeric"
          maxLength={20}
        />
        <TouchableOpacity
          style={[styles.submitButton, !barcode.trim() && styles.submitDisabled]}
          onPress={handleSubmit}
          disabled={!barcode.trim()}
        >
          <Text style={styles.submitText}>🔍 Look Up</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sampleTitle}>🇮🇳 Try These Indian Products</Text>
      <View style={styles.sampleGrid}>
        {SAMPLE_PRODUCTS.map((product) => (
          <TouchableOpacity
            key={product.barcode}
            style={styles.sampleItem}
            onPress={() => navigation.navigate('Result', { barcode: product.barcode })}
          >
            <Text style={styles.sampleEmoji}>{product.emoji}</Text>
            <Text style={styles.sampleName} numberOfLines={1}>{product.name}</Text>
            <Text style={styles.sampleBarcode}>{product.barcode}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f8f9fa' },
  title: { fontSize: 22, fontWeight: 'bold', color: '#1a1a2e', textAlign: 'center' },
  subtitle: { fontSize: 14, color: '#666', textAlign: 'center', marginTop: 8, marginBottom: 24 },
  inputContainer: { marginBottom: 30 },
  input: { backgroundColor: 'white', borderWidth: 2, borderColor: '#ddd', borderRadius: 12, padding: 16, fontSize: 20, textAlign: 'center', letterSpacing: 2, fontWeight: '600', color: '#333' },
  submitButton: { backgroundColor: '#FF6B35', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 12 },
  submitDisabled: { opacity: 0.5 },
  submitText: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  sampleTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 12 },
  sampleGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  sampleItem: { width: '47%', backgroundColor: 'white', padding: 12, borderRadius: 10, alignItems: 'center', borderWidth: 1, borderColor: '#eee' },
  sampleEmoji: { fontSize: 24 },
  sampleName: { fontSize: 13, fontWeight: '600', color: '#333', marginTop: 4 },
  sampleBarcode: { fontSize: 11, color: '#999', marginTop: 2 },
});