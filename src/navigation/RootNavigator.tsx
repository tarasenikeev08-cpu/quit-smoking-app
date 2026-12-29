import React from 'react';
import {View, ActivityIndicator, StyleSheet} from 'react-native';
import {NavigationContainer, DefaultTheme, Theme} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import OnboardingNavigator from './OnboardingNavigator';
import TabNavigator from './TabNavigator';
import Notice from '@/components/Notice';
import SlipScreen from '@/screens/slip/SlipScreen';
import PaywallScreen from '@/screens/onboarding/PaywallScreen';
import SettingsScreen from '@/screens/settings/SettingsScreen';
import EditHabitScreen from '@/screens/settings/EditHabitScreen';
import LegalScreen from '@/screens/settings/LegalScreen';
import {useStore} from '@/store';
import {useDayClock} from '@/lib/clock';
import {colors} from '@/theme';
import type {RootParamList} from './types';

const Stack = createNativeStackNavigator<RootParamList>();

const navTheme: Theme = {
  ...DefaultTheme,
  colors: {...DefaultTheme.colors, background: colors.paper, card: colors.paper},
};

export default function RootNavigator() {
  useDayClock();
  const hydrated = useStore(s => s.hydrated);
  const loadFailed = useStore(s => s.loadFailed);
  const retryLoad = useStore(s => s.retryLoad);
  const onboarded = useStore(s => s.onboarded);

  if (loadFailed) {
    return (
      <Notice
        title="Couldn’t load your data."
        body="It’s still saved on this device. Nothing has been changed."
        cta="Try again"
        onPress={retryLoad}
      />
    );
  }

  if (!hydrated) {
    return (
      <View style={styles.splash}>
        <ActivityIndicator color={colors.ink} />
      </View>
    );
  }

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator screenOptions={{headerShown: false}}>
        {!onboarded ? (
          <Stack.Screen name="Onboarding" component={OnboardingNavigator} />
        ) : (
          <Stack.Group>
            <Stack.Screen name="Tabs" component={TabNavigator} />
            <Stack.Screen
              name="Slip"
              component={SlipScreen}
              options={{presentation: 'modal'}}
            />
            <Stack.Screen
              name="Paywall"
              component={PaywallScreen}
              options={{presentation: 'modal'}}
            />
            {/* only while onboarded: deleting your data unmounts it and the
                navigator falls straight back to a fresh onboarding */}
            <Stack.Screen name="Settings" component={SettingsScreen} />
            <Stack.Screen name="EditHabit" component={EditHabitScreen} />
          </Stack.Group>
        )}
        {/* legal docs are reachable from onboarding and paywall footers too */}
        <Stack.Screen name="Legal" component={LegalScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  splash: {flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.paper},
});
