import { StyleSheet, View } from 'react-native';

type CassetteProps = {
  color?: string;
  large?: boolean;
};

// Simple shapes keep the cassette sharp at any screen size.
export default function Cassette({ color = '#C65B38', large = false }: CassetteProps) {
  return (
    <View style={[styles.shell, { backgroundColor: color }, large && styles.large]}>
      <View style={styles.label}>
        <View style={styles.topLine} />
        <View style={styles.window}>
          <View style={styles.reel} />
          <View style={styles.tape} />
          <View style={styles.reel} />
        </View>
        <View style={styles.stripe} />
      </View>
      <View style={styles.bottom}>
        <View style={styles.screw} />
        <View style={styles.screw} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    width: 74, height: 54, padding: 5,
    borderWidth: 3, borderColor: '#8E3D25', borderRadius: 3,
    justifyContent: 'space-between',
  },
  large: { width: 230, height: 168, padding: 14, borderWidth: 6 },
  label: { backgroundColor: '#FFF1D8', flex: 1, padding: 4, justifyContent: 'space-between' },
  topLine: { height: 3, backgroundColor: '#CBB99B', marginHorizontal: 6 },
  window: {
    height: '52%', backgroundColor: '#754D3B', borderRadius: 12,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
  },
  reel: { width: 15, height: 15, borderRadius: 8, borderWidth: 5, borderColor: '#F8EED9', backgroundColor: '#3B3027' },
  tape: { flex: 1 },
  stripe: { height: 4, backgroundColor: '#E6AE5F' },
  bottom: { flexDirection: 'row', justifyContent: 'space-between' },
  screw: { width: 5, height: 5, backgroundColor: '#F4DDA9' },
});
