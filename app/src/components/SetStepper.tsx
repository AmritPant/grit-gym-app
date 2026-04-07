import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, TextInput } from 'react-native';
import { Minus, Plus } from 'lucide-react-native';
import { Colors, FontFamily, Spacing } from '../constants/theme';

interface SetStepperProps {
  value: number;
  label: string;
  step?: number;
  min?: number;
  max?: number;
  decimals?: number;
  allowCustomInput?: boolean;
  onChange: (value: number) => void;
}

export function SetStepper({
  value,
  label,
  step = 1,
  min = 0,
  max = 9999,
  decimals = 0,
  allowCustomInput = false,
  onChange,
}: SetStepperProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [inputValue, setInputValue] = useState('');

  const decrement = () => {
    const next = parseFloat((value - step).toFixed(decimals));
    if (next >= min) onChange(next);
  };

  const increment = () => {
    const next = parseFloat((value + step).toFixed(decimals));
    if (next <= max) onChange(next);
  };

  const handleInputChange = (text: string) => {
    // Allow only numbers and one decimal point
    const sanitized = text.replace(/[^0-9.]/g, '');
    const parts = sanitized.split('.');
    if (parts.length > 2) return; // Don't allow more than one decimal point
    setInputValue(sanitized);
  };

  const handleInputSubmit = () => {
    const numValue = parseFloat(inputValue);
    if (!isNaN(numValue)) {
      const clamped = Math.max(min, Math.min(max, numValue));
      onChange(parseFloat(clamped.toFixed(decimals)));
    }
    setIsEditing(false);
    setInputValue('');
  };

  const handleInputBlur = () => {
    handleInputSubmit();
  };

  const displayValue = decimals > 0 ? value.toFixed(decimals) : String(value);

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <TouchableOpacity style={styles.btn} onPress={decrement} activeOpacity={0.7}>
          <Minus size={18} color={Colors.primary} strokeWidth={2.5} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.valueContainer}
          onPress={allowCustomInput ? () => {
            setIsEditing(true);
            setInputValue(displayValue);
          } : undefined}
          activeOpacity={allowCustomInput ? 0.7 : 1}
        >
          {isEditing && allowCustomInput ? (
            <TextInput
              style={styles.input}
              value={inputValue}
              onChangeText={handleInputChange}
              onBlur={handleInputBlur}
              onSubmitEditing={handleInputSubmit}
              keyboardType="decimal-pad"
              autoFocus
              selectTextOnFocus
            />
          ) : (
            <Text style={styles.value}>{displayValue}</Text>
          )}
        </TouchableOpacity>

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
  input: {
    fontFamily: FontFamily.spaceGroteskBold,
    fontSize: 22,
    color: Colors.onBackground,
    letterSpacing: -0.5,
    minWidth: 60,
    textAlign: 'center',
    padding: 0,
  },
  label: {
    fontFamily: FontFamily.interMedium,
    fontSize: 9,
    letterSpacing: 0.8,
    color: Colors.onSurfaceVariant,
    textTransform: 'uppercase',
  },
});
