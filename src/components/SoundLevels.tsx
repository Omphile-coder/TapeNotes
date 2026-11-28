import { StyleSheet, View } from 'react-native';

// Metering is a negative decibel value. Taller bars show louder input.
export default function SoundLevels({ metering }: { metering?: number }) {
  const loudness = Math.max(0, Math.min(1, ((metering ?? -60) + 60) / 60));
  return (
    <View accessibilityLabel="Microphone sound level" style={styles.bars}>
      {Array.from({ length: 23 }, (_, index) => {
        const pattern = 0.35 + ((index * 7) % 11) / 16;
        return <View key={index} style={[styles.bar, { height: 8 + loudness * pattern * 70 }]} />;
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bars: { height: 90, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 3 },
  bar: { width: 5, backgroundColor: '#B94D2C' },
});
