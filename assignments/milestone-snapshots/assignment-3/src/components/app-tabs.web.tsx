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
        <TabTrigger name="index" href={"/" as Href} asChild>
          <TabButton label="Home" />
        </TabTrigger>
        <TabTrigger name="explore" href="/explore" asChild>
          <TabButton label="Explore" />
        </TabTrigger>
      </TabList>
    </Tabs>
  );
}

type TabButtonProps = Omit<TabTriggerSlotProps, 'ref'> & { label: string };

function TabButton({ label, isFocused, ...props }: TabButtonProps) {
  return (
    <Pressable {...props} style={styles.tabButton} accessibilityRole="tab">
      <View style={[styles.pill, isFocused && styles.pillActive]}>
        <Text style={[styles.label, isFocused && styles.labelActive]}>{label}</Text>
      </View>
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
    paddingVertical: 8,
  },
  tabButton: { flex: 1, alignItems: 'center' },
  pill: { paddingVertical: 6, paddingHorizontal: 20, borderRadius: 16 },
  pillActive: { backgroundColor: Colors.mustardSoft },
  label: { fontSize: 13, color: Colors.muted, fontWeight: '600' },
  labelActive: { color: Colors.navy },
});
