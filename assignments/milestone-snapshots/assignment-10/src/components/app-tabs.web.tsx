import { Href } from 'expo-router';
import { TabList, TabSlot, TabTrigger, Tabs, TabTriggerSlotProps } from 'expo-router/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/colors';

// Web fallback for the native tabs: a phone-style bottom tab bar.
// Note: typed routes do not list "/" for an index inside a (group), so it is cast to Href.
export default function AppTabs() {
  return (
    <Tabs style={styles.root}>
      <TabSlot style={styles.slot} />
      <TabList style={styles.tabList}>
        <TabTrigger name="index" href={'/' as Href} asChild>
          <TabButton label="Home" icon="🏠" />
        </TabTrigger>
        <TabTrigger name="explore" href="/explore" asChild>
          <TabButton label="Explore" icon="🧭" />
        </TabTrigger>
      </TabList>
    </Tabs>
  );
}

type TabButtonProps = Omit<TabTriggerSlotProps, 'ref'> & { label: string; icon: string };

function TabButton({ label, icon, isFocused, ...props }: TabButtonProps) {
  return (
    <Pressable {...props} style={styles.tabButton} accessibilityRole="tab">
      <View style={[styles.pill, isFocused && styles.pillActive]}>
        <Text style={[styles.icon, !isFocused && styles.iconIdle]}>{icon}</Text>
      </View>
      <Text style={[styles.label, isFocused && styles.labelActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  slot: { flex: 1 },
  tabList: {
    flexDirection: 'row',
    backgroundColor: Colors.card,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: 6,
    paddingBottom: 8,
  },
  tabButton: { flex: 1, alignItems: 'center' },
  pill: { paddingVertical: 3, paddingHorizontal: 18, borderRadius: 14 },
  pillActive: { backgroundColor: Colors.brandSoft },
  icon: { fontSize: 18 },
  iconIdle: { opacity: 0.55 },
  label: { fontSize: 12, color: Colors.muted, fontWeight: '700', marginTop: 2 },
  labelActive: { color: Colors.brand },
});
