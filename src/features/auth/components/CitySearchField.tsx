import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { V3_COLORS } from '@/theme/v3Tokens';

import { searchLocationSuggestions } from '../services/auth.service';
import type { LocationSuggestion } from '../types/auth.types';

interface CitySearchFieldProps {
  value: string;
  onChangeText: (value: string) => void;
  onSelect: (suggestion: LocationSuggestion) => void;
  maxLength: number;
}

export function CitySearchField({ value, onChangeText, onSelect, maxLength }: CitySearchFieldProps) {
  const [focused, setFocused] = useState(false);
  const [suggestions, setSuggestions] = useState<LocationSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    const query = value.trim();
    if (!focused || query.length < 2) {
      setSuggestions([]);
      setLoading(false);
      setSearchError('');
      setHasSearched(false);
      return;
    }

    let active = true;
    const timer = setTimeout(() => {
      setLoading(true);
      setSearchError('');
      setHasSearched(false);
      searchLocationSuggestions(query)
        .then((results) => {
          if (active) {
            setSuggestions(results);
            setHasSearched(true);
          }
        })
        .catch(() => {
          if (active) {
            setSuggestions([]);
            setSearchError('Location search is unavailable right now. You can still enter your city.');
            setHasSearched(true);
          }
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 350);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [focused, value]);

  const showSuggestions = focused && value.trim().length >= 2 && (loading || hasSearched);

  return (
    <View className="mb-3.5">
      <Text className="mb-[7px] text-[13.5px] font-semibold text-ink-primary">City or area</Text>
      <View className={`h-[52px] flex-row items-center rounded-2xl border bg-surface px-[14px] ${focused ? 'border-ink-primary' : 'border-border'}`}>
        <Ionicons name="location-outline" size={18} color={V3_COLORS.inkMuted} className="mr-[10px]" />
        <TextInput
          className="h-full flex-1 py-0 text-[15px] text-ink-primary"
          value={value}
          onChangeText={onChangeText}
          placeholder="Search your city or neighbourhood"
          placeholderTextColor={V3_COLORS.inkSubtle}
          autoCapitalize="words"
          autoCorrect={false}
          maxLength={maxLength}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 180)}
          accessibilityLabel="Search city or area"
        />
        {loading ? <ActivityIndicator size="small" color={V3_COLORS.inkPrimary} /> : null}
      </View>

      {showSuggestions ? (
        <View className="mt-1 overflow-hidden rounded-2xl border border-border bg-surface">
          {loading && suggestions.length === 0 ? (
            <Text className="px-3.5 py-3 text-sm text-ink-secondary">Searching locations…</Text>
          ) : null}
          {searchError ? <Text className="px-3.5 py-3 text-sm text-ink-secondary">{searchError}</Text> : null}
          {!loading && !searchError && suggestions.length === 0 ? (
            <Text className="px-3.5 py-3 text-sm text-ink-secondary">No matching cities or areas found.</Text>
          ) : null}
          {suggestions.map((suggestion) => (
            <Pressable
              key={suggestion.id}
              onPress={() => {
                onSelect(suggestion);
                setSuggestions([]);
                setFocused(false);
              }}
              className="border-b border-border px-3.5 py-3 last:border-b-0"
              accessibilityRole="button"
              accessibilityLabel={`Select ${suggestion.label}`}
            >
              <Text className="text-sm font-semibold text-ink-primary">{suggestion.label}</Text>
              {suggestion.region && suggestion.region !== suggestion.city ? (
                <Text className="mt-0.5 text-xs text-ink-secondary">{suggestion.region}</Text>
              ) : null}
            </Pressable>
          ))}
        </View>
      ) : null}
      <View className="mt-1 flex-row flex-wrap items-center">
        <Text className="text-[10px] text-ink-muted">Powered by </Text>
        <Pressable onPress={() => void Linking.openURL('https://www.geoapify.com/')} accessibilityRole="link">
          <Text className="text-[10px] text-ink-muted underline">Geoapify</Text>
        </Pressable>
        <Text className="text-[10px] text-ink-muted"> · © </Text>
        <Pressable onPress={() => void Linking.openURL('https://www.openstreetmap.org/copyright')} accessibilityRole="link">
          <Text className="text-[10px] text-ink-muted underline">OpenStreetMap contributors</Text>
        </Pressable>
      </View>
    </View>
  );
}
