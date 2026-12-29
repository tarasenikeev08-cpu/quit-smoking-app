import React from 'react';
import {Modal, Pressable, StyleSheet, View} from 'react-native';

import Text from '@/components/Text';
import {Button} from '@/components/ui';
import {colors, radius} from '@/theme';
import {useMetrics} from '@/theme/metrics';

type Props = {
  visible: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
};

/**
 * A real confirm dialog on every platform. (Alert.alert is a silent no-op on
 * react-native-web, so a destructive action guarded by it would just run.)
 */
export default function ConfirmDialog({
  visible,
  title,
  body,
  confirmLabel,
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
}: Props) {
  const m = useMetrics();
  const T = m.type;
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={[styles.center, {paddingHorizontal: m.gutter}]}>
        {/* A sibling behind the card, not its parent: a pressable parent makes
            VoiceOver/TalkBack read the whole dialog as one element, and the two
            buttons inside can't be reached. */}
        <Pressable
          style={styles.scrim}
          onPress={onCancel}
          accessible={false}
          focusable={false}
          aria-hidden
        />
        <View style={styles.card} role="alertdialog" aria-label={title} accessibilityViewIsModal>
          <Text style={[T.h2, {color: colors.ink}]}>{title}</Text>
          <Text style={[T.body, styles.body]}>{body}</Text>
          <View style={styles.actions}>
            <Button label={confirmLabel} onPress={onConfirm} />
            <Button label={cancelLabel} variant="outline" onPress={onCancel} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  center: {flex: 1, justifyContent: 'center', alignItems: 'center'},
  scrim: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(26,26,23,0.45)',
  },
  card: {
    backgroundColor: colors.paper,
    borderRadius: radius.card,
    padding: 20,
    // fills the space between the gutters, capped and centred on wide screens
    width: '100%',
    maxWidth: 430,
  },
  body: {color: colors.muted, marginTop: 8},
  actions: {marginTop: 20, gap: 12},
});
