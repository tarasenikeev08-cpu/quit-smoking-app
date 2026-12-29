import React, {useState} from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';

import Text from '@/components/Text';
import Screen from '@/components/Screen';
import Icon from '@/components/Icon';
import ConfirmDialog from '@/components/ConfirmDialog';
import HabitFields from '@/components/HabitFields';
import QuitDateStepper from '@/components/QuitDateStepper';
import {Button, Pill} from '@/components/ui';
import {colors} from '@/theme';
import {useMetrics} from '@/theme/metrics';
import {useStore} from '@/store';
import {addDays, formatDay} from '@/lib/days';
import {rankForDays} from '@/lib/ranks';
import {correctQuitDate, latestQuitDate, progressDays, quitDateOf} from '@/lib/streak';
import {
  HABITS,
  HABIT_TYPES,
  HabitType,
  defaultHabit,
  formatMoney,
  monthlySpend,
  sameHabit,
  stepHabit,
} from '@/lib/savings';

/**
 * EDIT HABIT — correct what was entered in onboarding. Works on a draft: nothing
 * changes until Save, because the quit date also moves days, rank and savings.
 */
export default function EditHabitScreen() {
  const nav = useNavigation();
  const m = useMetrics();
  const T = m.type;
  const today = useStore(s => s.today);
  const savedHabit = useStore(s => s.habit);
  const streak = useStore(s => s.streak);
  const ledger = useStore(s => s.ledger);
  const savedDay = quitDateOf(useStore(s => s.quitDate), streak);
  const editHabit = useStore(s => s.editHabit);

  const [habit, setHabit] = useState(savedHabit);
  const [day, setDay] = useState(savedDay);
  const [confirming, setConfirming] = useState(false);

  const slip = latestQuitDate(savedDay, streak, ledger);
  const latest = slip !== null && slip < today ? slip : today;
  const changed = day !== savedDay || !sameHabit(habit, savedHabit);

  const rankNow = rankForDays(progressDays(streak, today)).current;
  const rankAfter = rankForDays(
    progressDays(correctQuitDate(streak, ledger, savedDay, day, today), today),
  ).current;
  const losesRank = rankAfter.threshold < rankNow.threshold;

  // another type starts from its own defaults; going back restores what was saved
  const pickType = (t: HabitType) =>
    setHabit(h =>
      h.type === t
        ? h
        : t === savedHabit.type
          ? savedHabit
          : {...defaultHabit(t), currencySymbol: h.currencySymbol},
    );

  const save = () => {
    setConfirming(false);
    editHabit(habit, day);
    nav.goBack();
  };

  return (
    <Screen scroll contentStyle={{paddingHorizontal: m.gutter, paddingBottom: m.h(0.05)}}>
      <View style={[styles.header, {height: m.band.header}]}>
        <Pressable
          onPress={() => nav.goBack()}
          hitSlop={14}
          accessibilityRole="button"
          accessibilityLabel="Back">
          <Icon name="chevronLeft" size={22} color={colors.ink} />
        </Pressable>
      </View>

      <Text accessibilityRole="header" style={[T.h1, styles.title]}>
        Your habit
      </Text>
      <Text style={[T.body, styles.sub]}>
        About <Text style={styles.strong}>{formatMoney(habit, monthlySpend(habit))}</Text> a month.
      </Text>

      <View
        accessibilityRole="radiogroup"
        accessibilityLabel="What you quit"
        style={[styles.types, {marginTop: m.h(0.03)}]}>
        {HABIT_TYPES.map(t => (
          <Pill
            key={t}
            label={HABITS[t].label}
            role="radio"
            active={t === habit.type}
            onPress={() => pickType(t)}
          />
        ))}
      </View>

      <View style={{height: m.h(0.01)}} />
      <HabitFields habit={habit} onStep={(key, dir) => setHabit(h => stepHabit(h, key, dir))} />

      <Text style={[T.label, styles.dateLabel, {marginTop: m.h(0.03)}]}>Quit date</Text>
      <QuitDateStepper
        day={day}
        today={today}
        latest={latest}
        onShift={n =>
          setDay(d => {
            const next = addDays(d, n);
            return n > 0 && next > latest ? d : next;
          })
        }
      />
      <Text style={[T.caption, styles.note]}>
        {slip !== null
          ? `You logged a slip on ${formatDay(slip, today)}. Your quit date can’t be later.`
          : 'Had a slip? Log it on Rank instead. Your rank stays.'}
      </Text>

      <Button
        label="Save"
        disabled={!changed}
        onPress={() => (losesRank ? setConfirming(true) : save())}
        style={{marginTop: m.h(0.04)}}
      />

      <ConfirmDialog
        visible={confirming}
        title="Change your quit date?"
        body={`With fewer days, your rank goes from ${rankNow.name} to ${rankAfter.name}. Companions above it lock again.`}
        confirmLabel="Change it"
        cancelLabel="Keep editing"
        onConfirm={save}
        onCancel={() => setConfirming(false)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {justifyContent: 'center', alignItems: 'flex-start'},
  title: {color: colors.ink, marginTop: 8},
  sub: {color: colors.muted, marginTop: 6},
  strong: {color: colors.ink, fontWeight: '600'},
  types: {flexDirection: 'row', flexWrap: 'wrap', gap: 8},
  dateLabel: {color: colors.muted, marginBottom: 8},
  note: {color: colors.muted, marginTop: 12},
});
