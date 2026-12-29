import React from 'react';

import Notice from './Notice';

/**
 * Last resort for an unexpected render error: a calm message and a way back in,
 * instead of a blank screen. The saved data is on disk and not touched.
 */
export default class ErrorBoundary extends React.Component<
  {children: React.ReactNode},
  {failed: boolean}
> {
  state = {failed: false};

  static getDerivedStateFromError() {
    return {failed: true};
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <Notice
        title="Something went wrong."
        body="Your streak and journal are safe on this device."
        cta="Try again"
        onPress={() => this.setState({failed: false})}
      />
    );
  }
}
