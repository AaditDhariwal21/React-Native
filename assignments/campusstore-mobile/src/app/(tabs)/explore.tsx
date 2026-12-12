import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors } from '@/constants/colors';

const STEPS = [
  { icon: '🔍', title: 'Browse', body: 'Pick a category on Home and see what is on the shelf.' },
  { icon: '🛍️', title: 'Order', body: 'Tap ADD on any product (cart launches next sprint).' },
  { icon: '⚡', title: 'Pick up', body: 'Collect from the counter in about 12 minutes.' },
];

const STORE_INFO = [
  { icon: '📍', title: 'Where we are', body: 'Ground floor, Hostel Block C — next to the mess entrance.' },
  { icon: '🕗', title: 'Store timings', body: 'Mon–Sun · 8:00 AM to 10:00 PM (closed during convocation).' },
  { icon: '🤝', title: 'Run by students', body: 'Managed by the Student Welfare Committee for campus residents.' },
  { icon: '💳', title: 'Payments', body: 'UPI, campus card and cash accepted at the counter.' },
];

export default function ExploreScreen() {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <Text style={styles.heroLabel}>EXPLORE</Text>
          <Text style={styles.heroTitle}>Your campus store,{'\n'}in your pocket</Text>
          <Text style={styles.heroBody}>A browsing guide for Riverside Campus residents.</Text>
        </View>

        <Text style={styles.sectionTitle}>How it works</Text>
        <View style={styles.stepsRow}>
          {STEPS.map((step, index) => (
            <View key={step.title} style={styles.step}>
              <Text style={styles.stepIcon}>{step.icon}</Text>
              <Text style={styles.stepTitle}>
                {index + 1}. {step.title}
              </Text>
              <Text style={styles.stepBody}>{step.body}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Store info</Text>
        {STORE_INFO.map((info) => (
          <View key={info.title} style={styles.card}>
            <View style={styles.cardIcon}>
              <Text style={styles.cardIconText}>{info.icon}</Text>
            </View>
            <View style={styles.cardText}>
              <Text style={styles.cardTitle}>{info.title}</Text>
              <Text style={styles.cardBody}>{info.body}</Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.bg },
  content: { padding: 16, paddingBottom: 32 },
  hero: { backgroundColor: Colors.brand, borderRadius: 20, padding: 20 },
  heroLabel: { fontSize: 12, fontWeight: '800', color: Colors.accent, letterSpacing: 1.2 },
  heroTitle: { fontSize: 24, lineHeight: 30, fontWeight: '900', color: Colors.white, marginTop: 4 },
  heroBody: { fontSize: 13.5, color: '#D9CCF2', marginTop: 6 },
  sectionTitle: { fontSize: 18, fontWeight: '900', color: Colors.ink, marginTop: 22, marginBottom: 10 },
  stepsRow: { flexDirection: 'row', gap: 8 },
  step: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  stepIcon: { fontSize: 22 },
  stepTitle: { fontSize: 13, fontWeight: '800', color: Colors.brand, marginTop: 6 },
  stepBody: { fontSize: 11.5, lineHeight: 16, color: Colors.muted, marginTop: 4 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: Colors.brandSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardIconText: { fontSize: 20 },
  cardText: { flex: 1, marginLeft: 12 },
  cardTitle: { fontSize: 15, fontWeight: '800', color: Colors.ink },
  cardBody: { fontSize: 13, lineHeight: 19, color: Colors.muted, marginTop: 2 },
});
