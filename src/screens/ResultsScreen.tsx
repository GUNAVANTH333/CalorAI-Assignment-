import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import GradientBackground from '../components/GradientBackground';
import { colors } from '../theme';

// Placeholder — implemented in Phase 6.
export default function ResultsScreen() {
  return (
    <GradientBackground>
      <View style={styles.center}>
        <Text style={styles.text}>Results screen</Text>
      </View>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  text: { color: colors.text, fontSize: 18 },
});
