import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors } from '@/constants/colors';

const STORE_INFO = [
  { title: 'Where we are', body: 'Ground floor, Hostel Block C — next to the mess entrance.' },
  { title: 'Store timings', body: 'Mon–Sun · 8:00 AM to 10:00 PM (closed during convocation).' },
  { title: 'Run by students', body: 'Managed by the Student Welfare Committee for campus residents.' },
];

export default function ExploreScreen() {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Explore CampusStore</Text>
        <Text style={styles.subtitle}>A browsing guide for Riverside Campus residents.</Text>

        {STORE_INFO.map((info) => (
          <View key={info.title} style={styles.card}>
            <Text style={styles.cardTitle}>{info.title}</Text>
            <Text style={styles.cardBody}>{info.body}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.paper },
  content: { padding: 20 },
  title: { fontSize: 26, fontWeight: '800', color: Colors.ink },
  subtitle: { fontSize: 15, color: Colors.muted, marginTop: 4, marginBottom: 16 },
  card: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardTitle: { fontSize: 16, fontWeight: '700', color: Colors.navy },
  cardBody: { fontSize: 14, lineHeight: 20, color: Colors.muted, marginTop: 4 },
});
