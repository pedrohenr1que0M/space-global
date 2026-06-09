import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { BorderRadius, FontSizes, Spacing } from '../constants/theme';

interface Props {
  label: string;
  color: string;
}

export function StatusBadge({ label, color }: Props) {
  return (
    <View style={[styles.badge, { borderColor: color }]}>
      <Text style={[styles.text, { color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderWidth: 1,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
  },
  text: {
    fontSize: FontSizes.xs,
    fontFamily: 'monospace',
    fontWeight: 'bold',
    letterSpacing: 1,
  },
});