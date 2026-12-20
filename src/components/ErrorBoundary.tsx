import React from 'react'

interface State {
  hasError: boolean
}

/** Filet de sécurité : une erreur d’affichage ne doit jamais laisser une page blanche. */
export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(error: Error) {
    console.error('[dzb] render error:', error.message)
  }

  render() {
    if (!this.state.hasError) return this.props.children
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-6 text-center">
        <p className="eyebrow">DzB Cake</p>
        <h1 className="display-title text-3xl sm:text-4xl">Une erreur est survenue</h1>
        <p className="body-copy max-w-md">
          Rechargez la page pour continuer. Si le problème persiste, contactez-nous au +257 69 00 00 00.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-2 rounded-sm bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Recharger la page
        </button>
      </div>
    )
  }
}
