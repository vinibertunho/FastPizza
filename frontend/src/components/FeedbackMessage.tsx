export default function FeedbackMessage({ error, notice, clearError, clearNotice }: { error: string; notice: string; clearError: () => void; clearNotice: () => void }) {
  return <>{error && <div className="alert" role="alert">{error}<button onClick={clearError} aria-label="Fechar">×</button></div>}{notice && <div className="notice" role="status">{notice}<button onClick={clearNotice} aria-label="Fechar">×</button></div>}</>;
}
