import { NativeTabs } from 'expo-router/native-tabs';

import { Colors } from '@/constants/colors';

// Native tab navigator (Android / iOS) with the two CampusStore tabs.
export default function AppTabs() {
  return (
    <NativeTabs
      backgroundColor={Colors.card}
      indicatorColor={Colors.mustardSoft}
      labelStyle={{ selected: { color: Colors.navy } }}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          src={require('@/assets/images/tabIcons/home.png')}
          renderingMode="template"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="explore">
        <NativeTabs.Trigger.Label>Explore</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          src={require('@/assets/images/tabIcons/explore.png')}
          renderingMode="template"
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
