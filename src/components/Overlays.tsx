import { useStore } from '../lib/storeContext'
import { Modal } from './ui'
import { btn } from '../lib/styles'
import { Icon } from './Icon'

export function ConfirmDialog() {
  const { confirm, askConfirm } = useStore()
  const close = () => askConfirm(null)
  return (
    <Modal open={!!confirm} onClose={close} label={confirm?.title ?? 'Confirmar'} width="max-w-sm">
      {confirm && (
        <div className="p-6">
          <p className="font-display text-xl font-medium">{confirm.title}</p>
          <p className="mt-2 text-sm text-muted">{confirm.body}</p>
          <div className="mt-6 flex justify-end gap-2">
            <button onClick={close} className={btn.ghost} autoFocus>Cancelar</button>
            <button onClick={() => { confirm.run(); close() }} className={btn.danger}>{confirm.confirm}</button>
          </div>
        </div>
      )}
    </Modal>
  )
}

export function Toasts() {
  const { toasts, dismissToast } = useStore()
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-20 z-50 flex flex-col items-center gap-2 px-4 md:bottom-6">
      {toasts.map((t) => (
        <div key={t.id} className="toast-in pointer-events-auto flex min-h-11 items-center gap-3 rounded-xl bg-ink py-2 pl-4 pr-2 text-sm text-paper shadow-2">
          <Icon name="check" className="h-4 w-4 opacity-70" />
          <span>{t.text}</span>
          {t.action && (
            <button onClick={() => { t.action!.run(); dismissToast(t.id) }} className="rounded-lg px-2.5 py-1.5 font-medium text-[var(--k-sakura)] hover:bg-white/10">
              {t.action.label}
            </button>
          )}
          <button onClick={() => dismissToast(t.id)} aria-label="Cerrar aviso" className="rounded-lg p-1.5 opacity-60 hover:opacity-100"><Icon name="x" className="h-3.5 w-3.5" /></button>
        </div>
      ))}
    </div>
  )
}
