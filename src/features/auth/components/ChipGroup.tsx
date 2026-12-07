import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

interface ChipGroupProps {
  label: string;
  options: readonly string[];
  selected: readonly string[];
  onToggle: (option: string) => void;
  fullWidthRow?: boolean;
}

/** Reusable V3 selectable pill group supporting wrapped tags or equal-width option rows. */
export function ChipGroup({
  label,
  options,
  selected,
  onToggle,
  fullWidthRow = false,
}: ChipGroupProps) {
  return (
    <View className="mb-3.5">
      <Text className="mb-1.5 text-[13.5px] font-semibold text-ink-primary">{label}</Text>
      <View className={fullWidthRow ? 'flex-row gap-2.5' : 'flex-row flex-wrap gap-2'}>
        {options.map((option) => {
          const isSelected = selected.includes(option);
          return (
            <TouchableOpacity
              key={option}
              onPress={() => onToggle(option)}
              activeOpacity={0.8}
              className={`items-center justify-center rounded-full border px-4 py-[8px] ${fullWidthRow ? 'flex-1' : ''} ${
                isSelected ? 'border-ink-primary bg-ink-primary' : 'border-border bg-surface'
              }`}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
            >
              <Text
                className={`text-[13.5px] ${
                  isSelected ? 'font-semibold text-surface' : 'font-medium text-ink-primary'
                }`}
              >
                {option}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

