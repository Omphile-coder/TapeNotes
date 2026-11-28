import { Pressable, StyleSheet, Text } from 'react-native';

type JournalButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  compact?: boolean;
  tone?: 'primary' | 'sage' | 'soft';
};

// The main action uses the warm terracotta colour from the journal design.
export default function JournalButton({ label, onPress, disabled, compact, tone = 'primary' }: JournalButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, tone === 'sage' && styles.sage, tone === 'soft' && styles.soft, compact && styles.compact, disabled && styles.disabled, pressed && styles.pressed]}
    >
      <Text style={[styles.label, tone !== 'primary' && styles.darkLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { backgroundColor: '#B94D2C', borderRadius: 18, padding: 18, alignItems: 'center' },
  compact: { borderRadius: 24, paddingVertical: 10, paddingHorizontal: 14 },
  sage: { backgroundColor: '#DDDEC5' },
  soft: { backgroundColor: '#F6DACB' },
  disabled: { opacity: 0.45 },
  pressed: { opacity: 0.8 },
  label: { color: '#FFF7E9', fontSize: 17, fontWeight: '700' },
  darkLabel: { color: '#2D2A25' },
});
