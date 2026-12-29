import React from 'react';
import {View, ScrollView, StyleSheet, ViewStyle, StyleProp, StatusBar} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {colors} from '@/theme';
import {MAX_COLUMN_WIDTH} from '@/theme/metrics';

type Props = {
  children: React.ReactNode;
  scroll?: boolean;
  dark?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  /** decorative layer that fills the whole screen, behind the content */
  backdrop?: React.ReactNode;
};

/** Warm-paper screen shell with safe-area insets. */
export default function Screen({children, scroll, dark, contentStyle, backdrop}: Props) {
  const bg = dark ? colors.ink : colors.paper;
  const Body = scroll ? ScrollView : View;
  return (
    <SafeAreaView style={[styles.safe, {backgroundColor: bg}]} edges={['top', 'bottom']}>
      <StatusBar barStyle={dark ? 'light-content' : 'dark-content'} />
      {backdrop}
      <Body
        style={styles.flex}
        contentContainerStyle={scroll ? [styles.scrollContent, styles.column, contentStyle] : undefined}>
        {scroll ? children : <View style={[styles.flex, styles.column, contentStyle]}>{children}</View>}
      </Body>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  // overflow:hidden clips the decorative layers that deliberately spill past
  // their parents (the hold bar's halo, the ember burst) at the screen edge,
  // so they can never add scrollable area. It does not affect the inner
  // ScrollView used by `scroll` screens.
  safe: {flex: 1, overflow: 'hidden'},
  flex: {flex: 1},
  // full width on phones; a centred phone-width column on tablets
  column: {width: '100%', maxWidth: MAX_COLUMN_WIDTH, alignSelf: 'center'},
  scrollContent: {paddingBottom: 32, flexGrow: 1},
});
