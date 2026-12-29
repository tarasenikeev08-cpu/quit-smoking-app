import React from 'react';
import {Text as RNText, TextProps} from 'react-native';

/**
 * Text already scales with the screen (see theme/metrics.ts) and sits in bands
 * that are a fixed share of its height, so the system "larger text" setting may
 * enlarge it by up to this much before it would spill out of its band. The
 * long-form legal documents scroll, and use React Native's Text without a cap.
 */
export const MAX_FONT_SCALE = 1.2;

export default function Text(props: TextProps) {
  return <RNText maxFontSizeMultiplier={MAX_FONT_SCALE} {...props} />;
}
