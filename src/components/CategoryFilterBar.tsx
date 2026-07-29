import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity } from 'react-native';

import { COLORS } from '../constants/colors';
import { CATEGORIES } from '../constants/categories';
import { Category } from '../types/category';

interface CategoryFilterBarProps {
  value: Category | null;
  onChange: (category: Category | null) => void;
}

export function CategoryFilterBar({ value, onChange }: CategoryFilterBarProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      <TouchableOpacity
        onPress={() => onChange(null)}
        style={[styles.chip, value === null && styles.chipSelected]}
        activeOpacity={0.85}
      >
        <Text style={[styles.chipText, value === null && styles.chipTextSelected]}>Все</Text>
      </TouchableOpacity>

      {CATEGORIES.map((category) => {
        const isSelected = value === category.value;
        return (
          <TouchableOpacity
            key={category.value}
            onPress={() => onChange(isSelected ? null : category.value)}
            style={[
              styles.chip,
              {
                backgroundColor: isSelected ? `${category.color}25` : COLORS.surfaceElevated,
                borderColor: isSelected ? category.color : COLORS.border,
              },
            ]}
            activeOpacity={0.85}
          >
            <Text style={[styles.chipText, isSelected && { color: category.color }]}>
              {category.emoji} {category.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { paddingHorizontal: 20, paddingBottom: 14, gap: 8 },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 13,
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceElevated,
    marginRight: 8,
  },
  chipSelected: {
    borderColor: COLORS.accent,
    backgroundColor: COLORS.accentSoft,
  },
  chipText: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '600' },
  chipTextSelected: { color: COLORS.accent },
});
