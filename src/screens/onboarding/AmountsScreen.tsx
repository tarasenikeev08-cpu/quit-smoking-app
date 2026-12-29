import React from 'react';
import {StyleSheet, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';

import Text from '@/components/Text';
import HabitFields from '@/components/HabitFields';
import {colors} from '@/theme';
import {useMetrics} from '@/theme/metrics';
import {useStore} from '@/store';
import {formatMoney, monthlySpend, stepHabit} from '@/lib/savings';
import type {OnboardingParamList} from '@/navigation/types';
import {OnboardingStep} from './flow';

/**
 * STEP 2 — AMOUNT A DAY, PRICE PER PACK, PACK SIZE. The live monthly figure
 * is the sub-line, so the effect of each input is visible as it changes.
 * frame: header 6.5 · companion 15 · headline 11 · sub 5 ·
 * gap 2 · three inputs 11 each, 1.5 between · [FLEX] · button 6.2 · bottom 3.5
 */
export default function AmountsScreen() {
  const nav = useNavigation<NativeStackNavigationProp<OnboardingParamList>>();
  const m = useMetrics();
  const habit = useStore(s => s.habit);
  const updateHabit = useStore(s => s.updateHabit);

  const verb = habit.type === 'vape' ? 'vape' : 'smoke';

  return (
    <OnboardingStep
      headline={`How much did you ${verb}?`}
      sub={
        <>
          About <Text style={styles.strong}>{formatMoney(habit, monthlySpend(habit))}</Text> a
          month.
        </>
      }
      cta="Continue"
      onNext={() => nav.navigate('QuitDate')}
    >
      <View style={{height: m.h(0.02)}} />
      <HabitFields
        habit={habit}
        // step the stored value, so a held (auto-repeating) button never works
        // from a stale one
        onStep={(key, dir) => updateHabit(stepHabit(useStore.getState().habit, key, dir))}
      />
    </OnboardingStep>
  );
}

const styles = StyleSheet.create({
  strong: {color: colors.ink, fontWeight: '600'},
});
