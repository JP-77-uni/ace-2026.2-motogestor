import { Component } from 'react'

export default class ErrorBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error) {
    console.error(error)
  }

  render() {
    if (!this.state.failed) return this.props.children

    return (
      <div className="login-screen">
        <div className="login-plate">
          <div className="login-band">Algo deu errado</div>
          <div className="login-body">
            <h1>Tela com problema</h1>
            <p>Os dados cadastrados estão seguros. Recarregue a página para continuar.</p>
            <button className="primary-button" onClick={() => window.location.reload()}>
              Recarregar
            </button>
          </div>
        </div>
      </div>
    )
  }
}
