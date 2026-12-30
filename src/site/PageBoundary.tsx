import { Component, type ReactNode } from 'react';
import { siteHref } from './nav';

/** A failed page/chunk must leave visible recovery controls, never an empty screen. */
export default class PageBoundary extends Component<{
  path: string; children: ReactNode; onError: () => void;
}, { path: string; failed: boolean }> {
  state = { path: this.props.path, failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  static getDerivedStateFromProps(props: { path: string }, state: { path: string }) {
    return props.path !== state.path ? { path: props.path, failed: false } : null;
  }
  componentDidCatch() { this.props.onError(); }
  render() {
    if (this.state.failed) return <div className="route-error" role="alert">
      This page could not load. Reload to retry.
      <button onClick={() => window.location.reload()}>Reload</button>
      <a href={siteHref('/')}>Home</a>
    </div>;
    return this.props.children;
  }
}
