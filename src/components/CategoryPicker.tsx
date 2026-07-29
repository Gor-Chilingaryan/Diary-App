import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity } from 'react-native';

import { COLORS } from '../constants/colors';
import { CATEGORIES } from '../constants/categories';
import { Category } from '../types/category';

interface CategoryPickerProps {
  value?: Category;
  onChange: (category?: Category) => void;
}

export function CategoryPicker({ value, onChange }: CategoryPickerProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      <TouchableOpacity
        onPress={() => onChange(undefined)}
        style={[styles.chip, !value && styles.chipSelected]}
        activeOpacity={0.85}
      >
        <Text style={[styles.chipText, !value && styles.chipTextSelected]}>Без тега</Text>
      </TouchableOpacity>

      {CATEGORIES.map((category) => {
        const isSelected = value === category.value;
        return (
          <TouchableOpacity
            key={category.value}
            onPress={() => onChange(category.value)}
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
  row: { paddingBottom: 18, gap: 8 },
  chip: {
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceElevated,
    marginRight: 8,
  },
  chipSelected: {
    borderColor: COLORS.accent,
    backgroundColor: COLORS.accentSoft,
  },
  chipText: { color: COLORS.textSecondary, fontSize: 13, fontWeight: '600' },
  chipTextSelected: { color: COLORS.accent },
});
