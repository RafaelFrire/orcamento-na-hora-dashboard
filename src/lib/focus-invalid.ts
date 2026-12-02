const INVALID = '[aria-invalid="true"], [data-invalid="true"]'

/** Rola até o primeiro campo com erro e dá foco nele (depois que o React pintou os erros). */
export function focusFirstInvalid(root: ParentNode = document) {
  setTimeout(() => {
    const el = root.querySelector<HTMLElement>(INVALID)
    if (!el) return
    el.scrollIntoView?.({ block: 'center', behavior: 'smooth' })
    el.focus?.({ preventScroll: true })
  }, 0)
}

/** Todo <form> que for enviado com erro de validação leva o foco ao primeiro campo inválido. */
export function installFormFocus() {
  document.addEventListener('submit', (e) => {
    if (e.target instanceof HTMLFormElement) focusFirstInvalid(e.target)
  })
}
