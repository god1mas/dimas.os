import { Component, type ReactNode } from 'react';

type Props = { children: ReactNode; onClose: () => void };
type State = { failed: boolean };

export default class AppErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return <div className="plain-panel" role="alert">
      <h1>Aplikasi tidak dapat dimuat</h1>
      <p>Periksa koneksi, lalu muat ulang halaman untuk mencoba lagi.</p>
      <div className="button-row">
        <button className="retro-button" onClick={() => window.location.reload()}>Muat ulang halaman</button>
        <button className="retro-button" onClick={this.props.onClose}>Tutup jendela</button>
      </div>
    </div>;
  }
}
