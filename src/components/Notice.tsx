import React from 'react';
import {StyleSheet, View} from 'react-native';

import {colors} from '@/theme';
import {useMetrics} from '@/theme/metrics';
import Screen from './Screen';
import Text from './Text';
import {Button} from './ui';

/** A full-screen message with one action, for when the app can't continue. */
export default function Notice({
  title,
  body,
  cta,
  onPress,
}: {
  title: string;
  body: string;
  cta: string;
  onPress: () => void;
}) {
  const m = useMetrics();
  return (
    <Screen>
      <View style={[styles.wrap, {paddingHorizontal: m.gutter, paddingBottom: m.band.gap}]}>
        <View style={styles.message} accessibilityRole="alert">
          <Text style={[m.type.h2, styles.title]}>{title}</Text>
          <Text style={[m.type.body, styles.body]}>{body}</Text>
        </View>
        <Button label={cta} onPress={onPress} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: {flex: 1},
  message: {flex: 1, justifyContent: 'center'},
  title: {color: colors.ink, textAlign: 'center'},
  body: {color: colors.muted, textAlign: 'center', marginTop: 8},
});
