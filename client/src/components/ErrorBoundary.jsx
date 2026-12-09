import React from 'react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[UI ErrorBoundary]', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          style={{
            minHeight: '60vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '4rem 2rem',
            textAlign: 'center',
          }}
        >
          <h1 style={{ fontSize: '3.2rem', fontWeight: 600, marginBottom: '1.2rem' }}>
            Something went wrong
          </h1>
          <p style={{ fontSize: '1.6rem', color: '#595959', maxWidth: '48rem', marginBottom: '2.4rem' }}>
            {this.state.errorMessage}
          </p>
          <button
            type="button"
            onClick={() => {
              this.setState({ hasError: false, errorMessage: '' });
              window.location.href = '/';
            }}
            style={{
              padding: '1.2rem 2.4rem',
              fontSize: '1.5rem',
              fontWeight: 600,
              backgroundColor: '#151717',
              color: '#ffffff',
              border: 'none',
              borderRadius: '999px',
              cursor: 'pointer',
            }}
          >
            Return to Home
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
