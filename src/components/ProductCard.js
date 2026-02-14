import React from 'react';
import { View, Text, StyleSheet, ScrollView, Image } from 'react-native';

const getCategoryEmoji = (category) => {
  switch (category?.toLowerCase()) {
    case 'food': return '🍽️';
    case 'medicine': return '💊';
    case 'nutraceutical': return '🌿';
    case 'skincare': return '🧴';
    case 'haircare': return '💇';
    default: return '📦';
  }
};

const getSafetyColor = (score) => {
  if (!score) return '#6c757d';
  if (score >= 80) return '#198754';
  if (score >= 60) return '#ffc107';
  return '#dc3545';
};

const getSafetyLabel = (score) => {
  if (!score) return 'Unknown';
  if (score >= 80) return 'Safe ✅';
  if (score >= 60) return 'Moderate ⚠️';
  return 'Caution ❌';
};

export default function ProductCard({ product }) {
  if (!product) return null;

  const safetyScore = product.safety_score || product.safetyScore;
  const category = product.category || 'Unknown';

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        {product.image_url ? (
          <Image source={{ uri: product.image_url }} style={styles.productImage} />
        ) : (
          <Text style={styles.emoji}>{getCategoryEmoji(category)}</Text>
        )}
        <Text style={styles.name}>{product.name || 'Unknown Product'}</Text>
        <Text style={styles.brand}>{product.brand || ''}</Text>
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryText}>{category.toUpperCase()}</Text>
        </View>
        {product.source && (
          <Text style={styles.sourceTag}>via {product.source}</Text>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Barcode</Text>
        <Text style={styles.barcode}>{product.barcode}</Text>
      </View>

      {safetyScore && (
        <View style={[styles.safetyBox, { borderColor: getSafetyColor(safetyScore) }]}>
          <Text style={styles.safetyTitle}>Safety Score</Text>
          <Text style={[styles.safetyScore, { color: getSafetyColor(safetyScore) }]}>
            {safetyScore}/100
          </Text>
          <Text style={[styles.safetyLabel, { color: getSafetyColor(safetyScore) }]}>
            {getSafetyLabel(safetyScore)}
          </Text>
          {product.nutriscore && (
            <Text style={styles.nutriscore}>Nutri-Score: {product.nutriscore.toUpperCase()}</Text>
          )}
        </View>
      )}

      {product.description && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📝 Description</Text>
          <Text style={styles.text}>{product.description}</Text>
        </View>
      )}

      {product.ingredients && product.ingredients !== 'Not available' && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🧪 Ingredients</Text>
          <Text style={styles.text}>{product.ingredients}</Text>
        </View>
      )}

      {product.warnings && (
        <View style={styles.warningBox}>
          <Text style={styles.warningTitle}>⚠️ Warnings / Allergens</Text>
          <Text style={styles.warningText}>{product.warnings}</Text>
        </View>
      )}

      {product.fssai_license && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🏛️ FSSAI License</Text>
          <Text style={styles.text}>{product.fssai_license}</Text>
        </View>
      )}

      {product.nutritional_info && (
        <View style={styles.nutritionBox}>
          <Text style={styles.sectionTitle}>📊 Nutritional Info (per 100g)</Text>
          {typeof product.nutritional_info === 'object' ? (
            Object.entries(product.nutritional_info).map(([key, value]) => {
              if (value === null || value === undefined) return null;
              const label = key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
              return (
                <View key={key} style={styles.nutritionRow}>
                  <Text style={styles.nutritionLabel}>{label}</Text>
                  <Text style={styles.nutritionValue}>{value}</Text>
                </View>
              );
            })
          ) : (
            <Text style={styles.text}>{product.nutritional_info}</Text>
          )}
        </View>
      )}

      {product.alternatives && product.alternatives.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>💊 Generic Alternatives</Text>
          {product.alternatives.map((alt, index) => (
            <View key={index} style={styles.altItem}>
              <Text style={styles.altName}>{alt.name}</Text>
              <Text style={styles.altPrice}>Rs.{alt.price}</Text>
            </View>
          ))}
        </View>
      )}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  header: { alignItems: 'center', marginBottom: 20, paddingBottom: 20, borderBottomWidth: 1, borderBottomColor: '#eee' },
  productImage: { width: 120, height: 120, borderRadius: 12, marginBottom: 12, resizeMode: 'contain' },
  emoji: { fontSize: 48, marginBottom: 8 },
  name: { fontSize: 22, fontWeight: 'bold', color: '#1a1a2e', textAlign: 'center' },
  brand: { fontSize: 16, color: '#666', marginTop: 4 },
  categoryBadge: { backgroundColor: '#FF6B35', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, marginTop: 8 },
  categoryText: { color: 'white', fontSize: 12, fontWeight: 'bold' },
  sourceTag: { fontSize: 11, color: '#999', marginTop: 6, fontStyle: 'italic' },
  section: { marginBottom: 16 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#1a1a2e', marginBottom: 6 },
  text: { fontSize: 14, color: '#444', lineHeight: 22 },
  barcode: { fontSize: 16, color: '#666', backgroundColor: '#f8f9fa', padding: 8, borderRadius: 4 },
  safetyBox: { borderWidth: 2, borderRadius: 12, padding: 16, alignItems: 'center', marginBottom: 16, backgroundColor: '#fff' },
  safetyTitle: { fontSize: 14, color: '#666' },
  safetyScore: { fontSize: 36, fontWeight: 'bold' },
  safetyLabel: { fontSize: 16, fontWeight: '600' },
  nutriscore: { fontSize: 12, color: '#666', marginTop: 4 },
  warningBox: { backgroundColor: '#fff3cd', borderLeftWidth: 4, borderLeftColor: '#ffc107', padding: 12, borderRadius: 8, marginBottom: 16 },
  warningTitle: { fontSize: 16, fontWeight: 'bold', color: '#856404', marginBottom: 4 },
  warningText: { fontSize: 14, color: '#856404' },
  nutritionBox: { backgroundColor: 'white', padding: 12, borderRadius: 12, marginBottom: 16, borderWidth: 1, borderColor: '#eee' },
  nutritionRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  nutritionLabel: { fontSize: 14, color: '#555' },
  nutritionValue: { fontSize: 14, fontWeight: '600', color: '#333' },
  altItem: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#eee' },
  altName: { fontSize: 14, color: '#444' },
  altPrice: { fontSize: 14, fontWeight: 'bold', color: '#198754' },
});