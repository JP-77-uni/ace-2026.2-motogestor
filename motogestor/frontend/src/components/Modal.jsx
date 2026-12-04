import { useEffect, useId, useRef } from 'react'

const focusable = 'input, select, textarea, button, [href], [tabindex]:not([tabindex="-1"])'

export default function Modal({ title, onClose, children, narrow = false }) {
  const dialog = useRef(null)
  const close = useRef(onClose)
  const titleId = useId()

  useEffect(() => {
    close.current = onClose
  })

  useEffect(() => {
    const previous = document.activeElement
    const node = dialog.current

    document.body.style.overflow = 'hidden'
    node.querySelector('input, select, textarea')?.focus()
    if (!node.contains(document.activeElement)) node.focus()

    function onKey(event) {
      if (event.key === 'Escape') {
        close.current()
        return
      }

      if (event.key !== 'Tab') return

      const items = [...node.querySelectorAll(focusable)].filter(item => !item.disabled)
      if (items.length === 0) return

      const first = items[0]
      const last = items[items.length - 1]

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKey)

    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      previous?.focus?.()
    }
  }, [])

  return (
    <div
      className="modal-backdrop"
      onMouseDown={event => {
        if (event.target === event.currentTarget) close.current()
      }}
    >
      <div
        ref={dialog}
        className={`modal-card${narrow ? ' modal-narrow' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <div className="modal-heading">
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="text-button" onClick={() => close.current()}>Fechar</button>
        </div>
        {children}
      </div>
    </div>
  )
}
