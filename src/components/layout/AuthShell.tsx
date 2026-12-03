import { CheckCircle2, Clock, FileText, MessageCircle, Send, Sparkles, TrendingUp } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'

import { Logo } from '@/components/shared/Logo'
import { ToastProvider } from '@/components/ui/toast'

const BARS = [38, 52, 44, 66, 58, 80, 72, 94]

/** Escala a vitrine para caber na altura da janela, sem gerar rolagem. */
function useFitScale() {
  const calc = () => Math.max(0.5, Math.min(1, (window.innerHeight - 380) / 440))
  const [scale, setScale] = useState(calc)
  useEffect(() => {
    const on = () => setScale(calc())
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return scale
}

function ShowcaseVisual() {
  const scale = useFitScale()
  return (
    <div className="mt-8" style={{ width: 560 * scale, height: 440 * scale }}>
      <div className="relative h-[420px] w-[560px] origin-top-left" style={{ transform: `scale(${scale})` }}>
        {/* Painel principal: resultado do negócio */}
        <div className="absolute top-0 left-0 w-[400px] rounded-2xl border border-white/10 bg-[#0E1422]/90 p-5 shadow-2xl shadow-black/50 backdrop-blur">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#F5F0E7]/60">Faturamento do mês</span>
            <span className="bg-success/15 text-success inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold">
              <TrendingUp className="size-3" /> +32%
            </span>
          </div>
          <p className="mt-1 text-3xl font-semibold tracking-tight text-[#F5F0E7]">R$ 48.920</p>
          <div className="mt-5 flex h-28 items-end gap-2.5">
            {BARS.map((h, i) => (
              <div
                key={i}
                style={{ height: `${h}%` }}
                className={`flex-1 rounded-t-md ${i === BARS.length - 1 ? 'bg-gradient-to-t from-[#F28A0B] to-[#FFB51B]' : 'bg-white/10'}`}
              />
            ))}
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3 border-t border-white/10 pt-4 text-xs">
            {[
              ['Enviados', '64'],
              ['Aprovados', '41'],
              ['Conversão', '64%'],
            ].map(([k, v]) => (
              <div key={k}>
                <p className="text-[#F5F0E7]/50">{k}</p>
                <p className="mt-0.5 text-base font-semibold text-[#F5F0E7]">{v}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Orçamento pronto */}
        <div className="absolute top-[96px] right-0 w-[260px] rotate-2 rounded-2xl bg-[#F5F0E7] p-4 text-[#070B14] shadow-2xl shadow-black/50">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-semibold">
              <FileText className="size-4 text-[#F28A0B]" /> ORC-2026-0048
            </span>
            <span className="rounded-full bg-[#79C91E]/20 px-2 py-0.5 text-[10px] font-semibold text-[#3F7A0C]">
              Aprovado
            </span>
          </div>
          <div className="mt-3 space-y-1.5 text-xs">
            {['Instalação split 12.000 BTU', 'Manutenção preventiva'].map((i) => (
              <div key={i} className="flex items-center gap-1.5">
                <CheckCircle2 className="size-3.5 text-[#79C91E]" /> {i}
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-black/10 pt-2.5">
            <span className="text-[11px] text-black/50">Total</span>
            <span className="text-sm font-bold">R$ 2.480,00</span>
          </div>
          <div className="mt-3 flex items-center gap-1.5 rounded-lg bg-[#070B14] px-2.5 py-1.5 text-[11px] text-[#F5F0E7]">
            <Send className="size-3 text-[#FFB51B]" /> Enviado pelo WhatsApp
          </div>
        </div>

        {/* Economia de tempo */}
        <div className="absolute bottom-0 left-4 flex w-[250px] items-center gap-3 rounded-2xl bg-gradient-to-br from-[#FFB51B] to-[#F28A0B] p-4 text-[#070B14] shadow-2xl shadow-black/50">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#070B14]/90 text-[#FFB51B]">
            <Clock className="size-6" />
          </span>
          <div>
            <p className="text-2xl leading-none font-bold">2 min</p>
            <p className="mt-1 text-xs font-medium">por orçamento, antes eram 30</p>
          </div>
        </div>

        {/* Mensagem do cliente */}
        <div className="absolute right-2 -bottom-4 w-[210px] rounded-2xl rounded-bl-sm border border-white/10 bg-[#0E1422] p-3 shadow-xl shadow-black/40">
          <p className="flex items-center gap-1.5 text-[10px] font-semibold text-[#79C91E]">
            <MessageCircle className="size-3" /> Cliente
          </p>
          <p className="mt-1 text-xs text-[#F5F0E7]">Fechado! Pode agendar para sexta 👍</p>
        </div>

        <span className="absolute -top-3 right-24 flex items-center gap-1 rounded-full border border-[#FFB51B]/40 bg-[#FFB51B]/10 px-2.5 py-1 text-[11px] font-medium text-[#FFB51B]">
          <Sparkles className="size-3" /> IA preenchendo
        </span>
      </div>
    </div>
  )
}

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <div className="grid h-screen grid-cols-1 lg:grid-cols-[1.15fr_1fr]">
        <section className="on-dark bg-sidebar relative hidden flex-col justify-between overflow-hidden p-12 lg:flex text-white">
          <div className="absolute -top-40 -right-40 size-[480px] rounded-full bg-[#FFB51B]/15 blur-3xl" />
          <div className="absolute -bottom-48 -left-32 size-[420px] rounded-full bg-[#F28A0B]/10 blur-3xl" />
          <Logo className="relative" />
          <div className="relative">
            <h1 className="max-w-xl text-4xl leading-tight font-semibold tracking-tight">
              Seus orçamentos, mais <span className="text-primary">rápidos</span> e profissionais.
            </h1>
            <p className="text-sidebar-foreground/70 mt-4 max-w-md">
              Crie propostas em minutos, envie pelo WhatsApp e acompanhe cada aprovação. Menos tempo no papel, mais
              tempo fechando negócio.
            </p>
            <ShowcaseVisual />
          </div>
          <p className="text-sidebar-foreground/40 relative text-xs">© 2026 Buritifly</p>
        </section>
        <section className="bg-background flex items-center justify-center overflow-y-auto p-10">
          <div className="bg-card w-full max-w-md rounded-xl border p-8 shadow-sm">{children}</div>
        </section>
      </div>
    </ToastProvider>
  )
}
