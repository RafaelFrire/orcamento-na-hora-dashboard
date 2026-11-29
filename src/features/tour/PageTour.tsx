import { Lightbulb } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLocation, useNavigate } from 'react-router-dom'

import { Button } from '@/components/ui/button'
import { useAuth } from '@/contexts/AuthContext'

import { findTour, OPEN_TOUR_EVENT } from './tours'

interface Box {
  top: number
  left: number
  width: number
  height: number
}

const CARD_WIDTH = 360
const CARD_HEIGHT = 250 // estimativa para decidir se cabe abaixo/acima
const GAP = 14
const PAD = 6
const MARGIN = 12
const MAX_TRIES = 8 // ~1,6 s esperando o elemento aparecer (dados carregando)

/** Chave "não mostrar dicas automáticas" (mantida do tour antigo). */
const disabledKey = (userId: string) => `product-tour-done:${userId}`
const seenKey = (userId: string, tourId: string) => `page-tour-seen:${userId}:${tourId}`

function read(key: string) {
  try {
    return localStorage.getItem(key) === '1'
  } catch {
    return false
  }
}

function write(key: string) {
  try {
    localStorage.setItem(key, '1')
  } catch {
    /* armazenamento indisponível: a dica pode reaparecer */
  }
}

function sameBox(a: Box | null, b: Box | null) {
  if (!a || !b) return a === b
  return a.top === b.top && a.left === b.left && a.width === b.width && a.height === b.height
}

function cardStyle(box: Box | null, vw: number, vh: number): React.CSSProperties {
  const width = Math.min(CARD_WIDTH, vw - MARGIN * 2)
  if (!box) return { top: '50%', left: '50%', width, transform: 'translate(-50%, -50%)' }

  const clampLeft = (x: number) => Math.max(MARGIN, Math.min(x, vw - width - MARGIN))
  const centeredLeft = clampLeft(box.left + box.width / 2 - width / 2)
  const bottom = box.top + box.height + PAD
  const top = box.top - PAD

  if (vh - bottom >= CARD_HEIGHT + GAP) return { top: bottom + GAP, left: centeredLeft, width }
  if (top >= CARD_HEIGHT + GAP) return { bottom: vh - top + GAP, left: centeredLeft, width }
  if (vw - (box.left + box.width) >= width + GAP + MARGIN)
    return { top: Math.max(MARGIN, Math.min(box.top, vh - CARD_HEIGHT - MARGIN)), left: box.left + box.width + PAD + GAP, width }
  if (box.left >= width + GAP + MARGIN)
    return { top: Math.max(MARGIN, Math.min(box.top, vh - CARD_HEIGHT - MARGIN)), left: box.left - PAD - GAP - width, width }
  // Alvo grande demais: o cartão fica fixo na base da tela, sem esconder o cabeçalho.
  return { bottom: MARGIN * 2, left: centeredLeft, width }
}

/**
 * Tour assistido: identifica a rota atual e destaca, na própria tela, os elementos
 * que o usuário precisa usar. Aparece sozinho na primeira visita de cada página e
 * pode ser reaberto pelo botão "?" do cabeçalho.
 */
export function PageTour() {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const userId = user?.id
  const tour = useMemo(() => findTour(pathname), [pathname])

  const [open, setOpen] = useState(false)
  const [index, setIndex] = useState(0)
  const [box, setBox] = useState<Box | null>(null)
  const [viewport, setViewport] = useState({ w: window.innerWidth, h: window.innerHeight })
  const direction = useRef<1 | -1>(1)
  const primary = useRef<HTMLButtonElement>(null)

  const steps = tour?.steps ?? []
  const step = steps[index]
  const last = index === steps.length - 1

  // Primeira visita à página: abre sozinho, a menos que o usuário tenha desativado as dicas.
  useEffect(() => {
    setBox(null)
    setIndex(0)
    direction.current = 1
    setOpen(!!(userId && tour && !read(disabledKey(userId)) && !read(seenKey(userId, tour.id))))
  }, [userId, tour])

  // Botão "?" do cabeçalho: reabre a dica desta página.
  useEffect(() => {
    const reopen = () => {
      if (!tour) return
      direction.current = 1
      setIndex(0)
      setBox(null)
      setOpen(true)
    }
    window.addEventListener(OPEN_TOUR_EVENT, reopen)
    return () => window.removeEventListener(OPEN_TOUR_EVENT, reopen)
  }, [tour])

  const close = useCallback(() => {
    setOpen(false)
    if (userId && tour) write(seenKey(userId, tour.id))
  }, [userId, tour])

  const disableAuto = useCallback(() => {
    if (userId) write(disabledKey(userId))
    close()
  }, [userId, close])

  const go = useCallback(
    (delta: 1 | -1) => {
      direction.current = delta
      setBox(null)
      setIndex((i) => Math.max(0, Math.min(i + delta, steps.length - 1)))
    },
    [steps.length],
  )

  // Acompanha o elemento destacado (rola até ele e remede se o layout mudar).
  useEffect(() => {
    if (!open || !step?.target) {
      setBox(null)
      return
    }
    const selector = step.target
    let tries = 0
    let scrolled = false

    const measure = () => {
      const el = document.querySelector(selector)
      if (!el) {
        tries += 1
        if (tries === MAX_TRIES) {
          if (step.optional) {
            // Elemento ausente (ex.: sem permissão): pula o passo na direção em que o usuário vinha.
            const next = index + direction.current
            if (next < 0 || next >= steps.length) {
              if (direction.current === 1) close()
              else setIndex(0)
            } else setIndex(next)
          }
        }
        setBox((b) => (b === null ? b : null))
        return
      }
      if (!scrolled) {
        scrolled = true
        el.scrollIntoView?.({ block: 'center', behavior: 'auto' })
      }
      const r = el.getBoundingClientRect()
      const next = { top: r.top, left: r.left, width: r.width, height: r.height }
      setBox((b) => (sameBox(b, next) ? b : next))
    }

    measure()
    const timer = window.setInterval(measure, 200)
    return () => window.clearInterval(timer)
  }, [open, step, index, steps.length, close])

  useEffect(() => {
    if (!open) return
    const resize = () => setViewport({ w: window.innerWidth, h: window.innerHeight })
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    window.addEventListener('resize', resize)
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('resize', resize)
      window.removeEventListener('keydown', key)
    }
  }, [open, close])

  useEffect(() => {
    if (open) primary.current?.focus({ preventScroll: true })
  }, [open, index])

  if (!open || !tour || !step) return null

  const spotlight = step.target && box
  const titleId = 'page-tour-title'

  return createPortal(
    <div className="fixed inset-0 z-[70]">
      {/* Bloqueia cliques no resto da página enquanto a dica está aberta. */}
      <div className={spotlight ? 'absolute inset-0' : 'absolute inset-0 bg-black/55'} aria-hidden />
      {spotlight && (
        <div
          aria-hidden
          className="ring-primary pointer-events-none absolute rounded-lg ring-2 transition-all duration-200"
          style={{
            top: box.top - PAD,
            left: box.left - PAD,
            width: box.width + PAD * 2,
            height: box.height + PAD * 2,
            boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.55)',
          }}
        />
      )}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="bg-card absolute rounded-xl border p-5 shadow-2xl"
        style={cardStyle(spotlight ? box : null, viewport.w, viewport.h)}
      >
        <div className="flex items-start gap-3">
          <span className="bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-lg">
            <Lightbulb className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="text-muted-foreground text-xs">
              Dica {index + 1} de {steps.length}
            </p>
            <h2 id={titleId} className="font-semibold">{step.title}</h2>
          </div>
        </div>
        <p className="mt-3 text-sm leading-relaxed">{step.text}</p>

        <div className="mt-4 flex justify-center gap-1.5" aria-hidden>
          {steps.map((_, i) => (
            <span key={i} className={i === index ? 'bg-primary h-1.5 w-5 rounded-full' : 'bg-border h-1.5 w-1.5 rounded-full'} />
          ))}
        </div>

        {last && tour.next && (
          <Button
            variant="secondary"
            size="sm"
            className="mt-4 h-auto min-h-8 w-full justify-between py-1.5 whitespace-normal"
            onClick={() => {
              close()
              navigate(tour.next!.to)
            }}
          >
            <span className="text-left">{tour.next.label}</span>
            <span aria-hidden>→</span>
          </Button>
        )}

        <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
          {!last && (
            <Button variant="ghost" size="sm" className="mr-auto" onClick={close}>
              Pular
            </Button>
          )}
          {index > 0 && (
            <Button variant="outline" size="sm" onClick={() => go(-1)}>
              Voltar
            </Button>
          )}
          <Button ref={primary} size="sm" onClick={() => (last ? close() : go(1))}>
            {last ? 'Concluir' : 'Próximo'}
          </Button>
        </div>

        {index === 0 && (
          <button type="button" onClick={disableAuto} className="text-muted-foreground hover:text-foreground mt-3 text-xs underline underline-offset-2">
            Não mostrar dicas automáticas
          </button>
        )}
      </div>
    </div>,
    document.body,
  )
}
