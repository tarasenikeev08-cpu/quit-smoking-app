import React from 'react';
import {StyleSheet, View} from 'react-native';

import Text from '@/components/Text';
import Stepper from '@/components/Stepper';
import {colors} from '@/theme';
import {useMetrics} from '@/theme/metrics';
import {
  HABITS,
  Habit,
  HabitField,
  formatAmount,
  formatMoney,
  formatPrice,
  habitRange,
  unitFor,
} from '@/lib/savings';

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

type Props = {
  habit: Habit;
  /** step from the latest value, not `habit`: a held button can outrun renders */
  onStep: (key: HabitField, dir: 1 | -1) => void;
};

/** Amount a day, price per pack, pack size. Three inputs 11 each, 1.5 between. */
export default function HabitFields({habit, onStep}: Props) {
  const m = useMetrics();
  const T = m.type;
  const {unit, pack} = HABITS[habit.type];

  const field = (key: HabitField, label: string, shown: string, spoken: string) => {
    const range = habitRange(habit.type, key);
    return (
      <View
        style={[
          styles.field,
          {height: m.h(0.11), marginTop: key === 'amountPerDay' ? 0 : m.h(0.015)},
        ]}>
        <Text style={[T.label, styles.label]}>{label}</Text>
        <Stepper
          heightFraction={0.07}
          value={shown}
          accessibilityLabel={spoken}
          onDecrement={() => onStep(key, -1)}
          onIncrement={() => onStep(key, 1)}
          canDecrement={habit[key] > range.min}
          canIncrement={habit[key] < range.max}
        />
      </View>
    );
  };

  return (
    <>
      {field(
        'amountPerDay',
        `${cap(unit.many)} a day`,
        formatAmount(habit.amountPerDay),
        `${formatAmount(habit.amountPerDay)} ${unitFor(habit, habit.amountPerDay)} a day`,
      )}
      {field(
        'pricePerPack',
        `Price per ${pack.one}`,
        formatMoney(habit, habit.pricePerPack, true),
        `${formatPrice(habit, habit.pricePerPack)} per ${pack.one}`,
      )}
      {field(
        'unitsPerPack',
        `${cap(unit.many)} per ${pack.one}`,
        String(habit.unitsPerPack),
        `${habit.unitsPerPack} ${unitFor(habit, habit.unitsPerPack)} per ${pack.one}`,
      )}
    </>
  );
}

const styles = StyleSheet.create({
  // label sits directly on its control; the band's slack goes above the pair
  field: {justifyContent: 'flex-end'},
  label: {color: colors.muted, marginBottom: 8},
});
