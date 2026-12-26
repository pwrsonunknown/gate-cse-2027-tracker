import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import DesktopWidgetApp from './components/DesktopWidgetApp.jsx'
import './index.css'

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
    this.setState({ error, errorInfo });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '2rem', color: '#f87171', background: '#090d16', minHeight: '100vh', fontFamily: 'monospace' }}>
          <h2 style={{ fontSize: '1.4rem', marginBottom: '1rem', color: '#fca5a5', fontWeight: 'bold' }}>
            ⚠️ Application Render Error Detected
          </h2>
          <div style={{ whiteSpace: 'pre-wrap', background: '#1e293b', padding: '1rem', borderRadius: '0.75rem', color: '#f87171', marginBottom: '1rem', border: '1px solid #ef4444' }}>
            {this.state.error && this.state.error.toString()}
          </div>
          <pre style={{ whiteSpace: 'pre-wrap', background: '#0f172a', padding: '1rem', borderRadius: '0.75rem', color: '#94a3b8', fontSize: '0.8rem', overflowX: 'auto' }}>
            {this.state.errorInfo && this.state.errorInfo.componentStack}
          </pre>
          <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem' }}>
            <button 
              onClick={() => window.location.reload()} 
              style={{ padding: '0.6rem 1.2rem', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '0.5rem', cursor: 'pointer', fontWeight: 'bold' }}
            >
              Reload Page
            </button>
            <button 
              onClick={() => { localStorage.clear(); window.location.reload(); }} 
              style={{ padding: '0.6rem 1.2rem', background: '#ef4444', color: 'white', border: 'none', borderRadius: '0.5rem', cursor: 'pointer', fontWeight: 'bold' }}
            >
              Reset Cache & Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const isWidgetHash = window.location.hash === '#widget';
if (isWidgetHash) {
  document.documentElement.classList.add('widget-mode');
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      {isWidgetHash ? <DesktopWidgetApp /> : <App />}
    </ErrorBoundary>
  </React.StrictMode>,
)
