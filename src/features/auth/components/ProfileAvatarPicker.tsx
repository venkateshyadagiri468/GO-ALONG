import React from 'react';
import { Image, TouchableOpacity, View } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

import { V3_COLORS } from '@/theme/v3Tokens';

interface ProfileAvatarPickerProps {
  imageUri: string | null;
  onPress: () => void;
  disabled?: boolean;
}

/** Dashed V3 circular avatar selector with camera-plus placeholder and navy edit badge. */
export function ProfileAvatarPicker({
  imageUri,
  onPress,
  disabled = false,
}: ProfileAvatarPickerProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.8}
      className="relative h-[82px] w-[82px]"
      accessibilityRole="button"
      accessibilityLabel={imageUri ? 'Change profile photo' : 'Upload profile photo'}
    >
      <View
        className="h-full w-full items-center justify-center bg-warm-ivory"
        style={{
          borderWidth: 1.5,
          borderStyle: 'dashed',
          borderColor: V3_COLORS.brandOrange,
          borderRadius: 9999,
        }}
      >
        {imageUri ? (
          <View className="h-[74px] w-[74px] overflow-hidden rounded-full bg-surface">
            <Image source={{ uri: imageUri }} className="h-full w-full" resizeMode="cover" />
          </View>
        ) : (
          <MaterialCommunityIcons
            name="camera-plus-outline"
            size={26}
            color={V3_COLORS.inkPrimary}
          />
        )}
      </View>

      <View className="absolute bottom-0 right-0 h-7 w-7 items-center justify-center rounded-full border-2 border-canvas bg-ink-primary">
        <Ionicons name="pencil" size={13} color="#FFFFFF" />
      </View>
    </TouchableOpacity>
  );
}

