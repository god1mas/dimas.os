import { Component, type ReactNode } from 'react';
import { useLocale } from './i18n';

type Props = { children: ReactNode; onClose: () => void };
type State = { failed: boolean };

export default class AppErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return <ErrorPanel onClose={this.props.onClose} />;
  }
}

function ErrorPanel({ onClose }: { onClose: () => void }) {
  const { text } = useLocale();
  return <div className="plain-panel" role="alert">
      <h1>{text('App could not be loaded', 'Aplikasi tidak dapat dimuat')}</h1>
      <p>{text('Check your connection, then reload to try again.', 'Periksa koneksi, lalu muat ulang halaman untuk mencoba lagi.')}</p>
      <div className="button-row">
        <button className="retro-button" onClick={() => window.location.reload()}>{text('Reload page', 'Muat ulang halaman')}</button>
        <button className="retro-button" onClick={onClose}>{text('Close window', 'Tutup jendela')}</button>
      </div>
    </div>;
}
