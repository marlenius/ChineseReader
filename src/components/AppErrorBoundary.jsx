import { Component } from 'react';

const ERROR_TITLE = 'Application error';
const ERROR_MESSAGE = 'Reload the page and try again.';

export default class AppErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('Unhandled React render error', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="app-error-boundary" role="alert">
          <h1>{ERROR_TITLE}</h1>
          <p>{ERROR_MESSAGE}</p>
        </main>
      );
    }

    return this.props.children;
  }
}
