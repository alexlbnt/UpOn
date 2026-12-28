import { Pressable, Text } from 'react-native';

export interface ButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}

export function Button({ label, onPress, disabled = false }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      className="min-h-12 items-center justify-center rounded-md bg-primary px-4 active:opacity-80 disabled:opacity-50"
      disabled={disabled}
      onPress={onPress}
    >
      <Text className="text-base font-semibold text-primary-foreground">{label}</Text>
    </Pressable>
  );
}
