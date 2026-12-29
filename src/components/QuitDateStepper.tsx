import React from 'react';
import {StyleSheet} from 'react-native';
import dayjs from 'dayjs';

import Text from '@/components/Text';
import Stepper from '@/components/Stepper';
import {colors} from '@/theme';
import {useMetrics} from '@/theme/metrics';
import {DayKey, dayDiff, relativeDay} from '@/lib/days';
import {MAX_QUIT_DAYS_AGO} from '@/store';

type Props = {
  day: DayKey;
  today: DayKey;
  /** latest day that can be chosen (defaults to today) */
  latest?: DayKey;
  onShift: (days: 1 | -1) => void;
};

/** The quit date, one day at a time. 16% of screen height. */
export default function QuitDateStepper({day, today, latest = today, onShift}: Props) {
  const m = useMetrics();
  const T = m.type;
  const big = dayjs(day).format('ddd D MMM');
  const relative = relativeDay(day, today);
  const yearNote = day.slice(0, 4) !== today.slice(0, 4) ? ` · ${day.slice(0, 4)}` : '';

  return (
    <Stepper
      heightFraction={0.16}
      value={big}
      accessibilityLabel={`Quit date ${dayjs(day).format('dddd D MMMM YYYY')}, ${relative}`}
      onDecrement={() => onShift(-1)}
      onIncrement={() => onShift(1)}
      canDecrement={dayDiff(day, today) < MAX_QUIT_DAYS_AGO}
      canIncrement={day < latest}>
      <Text style={[T.h1, {color: colors.ink}]}>{big}</Text>
      <Text style={[T.caption, styles.relative]}>
        {relative}
        {yearNote}
      </Text>
    </Stepper>
  );
}

const styles = StyleSheet.create({
  relative: {color: colors.muted, marginTop: 6},
});
