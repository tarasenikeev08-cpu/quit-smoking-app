import React from 'react';
import {Text} from 'react-native';
import renderer, {act} from 'react-test-renderer';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import ErrorBoundary from '../src/components/ErrorBoundary';

test('a crash while drawing shows a way back instead of a blank app', () => {
  const log = jest.spyOn(console, 'error').mockImplementation(() => {});
  let broken = true;
  const Child = () => {
    if (broken) throw new Error('boom');
    return <Text>all good</Text>;
  };
  let tree!: renderer.ReactTestRenderer;
  act(() => {
    tree = renderer.create(
      <SafeAreaProvider
        initialMetrics={{
          frame: {x: 0, y: 0, width: 390, height: 844},
          insets: {top: 0, left: 0, right: 0, bottom: 0},
        }}>
        <ErrorBoundary>
          <Child />
        </ErrorBoundary>
      </SafeAreaProvider>,
    );
  });
  expect(JSON.stringify(tree.toJSON())).not.toContain('all good');

  broken = false;
  const button = tree.root.findAll(n => n.props.accessibilityRole === 'button' && n.props.onPress)[0];
  act(() => button.props.onPress());
  expect(JSON.stringify(tree.toJSON())).toContain('all good');
  act(() => tree.unmount());
  log.mockRestore();
});
