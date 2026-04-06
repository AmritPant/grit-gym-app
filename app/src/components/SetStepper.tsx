import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Minus, Plus } from 'lucide-react-native';
import { Colors, FontFamily, Spacing } from '../constants/theme';

interface SetStepperProps {
  value: number;
  label: string;
  step?: number;
  min?: number;
  max?: number;
  decimals?: number;
  onChange: (value: number) => void;
}

export function SetStepper({
  value,
  label,
  step = 1,
  min = 0,
  max = 9999,
  decimals = 0,
  onChange,
}: SetStepperProps) {
  const decrement = () => {
    const next = parseFloat((value - step).toFixed(decimals));
    if (next >= min) onChange(next);
  };

  const increment = () => {
    const next = parseFloat((value + step).toFixed(decimals));
    if (next <= max) onChange(next);
  };

  const displayValue = decimals > 0 ? value.toFixed(decimals) : String(value);

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <TouchableOpacity style={styles.btn} onPress={decrement} activeOpacity={0.7}>
          <Minus size={18} color={Colors.primary} strokeWidth={2.5} />
        </TouchableOpacity>

        <View style={styles.valueContainer}>
          <Text style={styles.value}>{displayValue}</Text>
        </View>

        <TouchableOpacity style={styles.btn} onPress={increment} activeOpacity={0.7}>
          <Plus size={18} color={Colors.primary} strokeWidth={2.5} />
        </TouchableOpacity>
      </View>

      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  btn: {
    width: 44,
    height: 44,
    backgroundColor: Colors.surfaceContainerHighest,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
  },
  valueContainer: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: 6,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    minWidth: 70,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.outline,
  },
  value: {
    fontFamily: FontFamily.spaceGroteskBold,
    fontSize: 26,
    color: Colors.onBackground,
    letterSpacing: -0.5,
  },
  label: {
    fontFamily: FontFamily.interMedium,
    fontSize: 9,
    letterSpacing: 0.8,
    color: Colors.onSurfaceVariant,
    textTransform: 'uppercase',
  },
});
