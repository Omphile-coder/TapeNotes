import { Pressable, StyleSheet, Text } from 'react-native';

type JournalButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  compact?: boolean;
};

// The main action uses the warm terracotta colour from the journal design.
export default function JournalButton({ label, onPress, disabled, compact }: JournalButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, compact && styles.compact, disabled && styles.disabled, pressed && styles.pressed]}
    >
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { backgroundColor: '#B94D2C', borderRadius: 18, padding: 18, alignItems: 'center' },
  compact: { borderRadius: 24, paddingVertical: 10, paddingHorizontal: 14 },
  disabled: { opacity: 0.45 },
  pressed: { opacity: 0.8 },
  label: { color: '#FFF7E9', fontSize: 17, fontWeight: '700' },
});
