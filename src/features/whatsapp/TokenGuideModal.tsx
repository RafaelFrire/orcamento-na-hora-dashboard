import { ArrowRight, ExternalLink } from 'lucide-react'
import { useState, type ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/dialog'

import { META_LINKS } from './metaLinks'

/* ---------- Peças das ilustrações (visual neutro de "tela externa", igual em tema claro e escuro) ---------- */

function Browser({ url, children }: { url: string; children: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-lg border border-slate-300 bg-white text-[11px] text-slate-800 shadow-sm" aria-hidden>
      <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-100 px-3 py-1.5">
        <span className="flex gap-1">
          <i className="size-2 rounded-full bg-red-400" />
          <i className="size-2 rounded-full bg-amber-400" />
          <i className="size-2 rounded-full bg-green-400" />
        </span>
        <span className="flex-1 truncate rounded bg-white px-2 py-0.5 text-slate-500">{url}</span>
      </div>
      <div className="min-h-44 p-4">{children}</div>
    </div>
  )
}

/** Marca o ponto da tela em que o usuário deve clicar ou copiar. */
function Spot({ label, children, className = '' }: { label: string; children: ReactNode; className?: string }) {
  return (
    <span className={`relative inline-block rounded ring-2 ring-orange-500 ring-offset-2 ring-offset-white ${className}`}>
      {children}
      <span className="absolute -top-2.5 -right-2 z-10 animate-pulse rounded-full bg-orange-500 px-1.5 py-px text-[9px] font-semibold whitespace-nowrap text-white">{label}</span>
    </span>
  )
}

function Fake({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <span className={`inline-block rounded border border-slate-300 bg-white px-2 py-1 ${className}`}>{children}</span>
}

function MetaButton({ children }: { children: ReactNode }) {
  return <span className="inline-block rounded bg-blue-600 px-3 py-1 font-medium text-white">{children}</span>
}

function Check({ children }: { children: ReactNode }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className="flex size-3.5 items-center justify-center rounded-sm bg-blue-600 text-[9px] text-white">✓</span>
      {children}
    </span>
  )
}

/* ---------- Passos ---------- */

interface GuideStep {
  title: string
  body: ReactNode
  link?: { href: string; label: string }
  mock: ReactNode
}

const steps: GuideStep[] = [
  {
    title: 'Copie o Phone number ID e o Account ID',
    body: (
      <>
        No app da Meta, abra <strong>WhatsApp &gt; Configuração da API</strong>. Copie o <strong>Phone number ID</strong> e o{' '}
        <strong>WhatsApp Business Account ID</strong>. <strong>Não use</strong> o &quot;Token de acesso temporário&quot; que aparece ali: ele vale só ~24 horas.
      </>
    ),
    link: { href: META_LINKS.apps, label: 'Abrir Meus apps' },
    mock: (
      <Browser url="developers.facebook.com › Seu app › WhatsApp › Configuração da API">
        <p className="mb-2 font-semibold">Enviar mensagens com a API</p>
        <div className="space-y-2.5">
          <div>
            <p className="mb-1 text-slate-500">Phone number ID</p>
            <Spot label="Copie"><Fake className="font-mono">109876543210123</Fake></Spot>
          </div>
          <div>
            <p className="mb-1 text-slate-500">WhatsApp Business Account ID</p>
            <Spot label="Copie"><Fake className="font-mono">112233445566778</Fake></Spot>
          </div>
          <div>
            <p className="mb-1 text-slate-500">Token de acesso temporário</p>
            <span className="relative inline-block">
              <Fake className="font-mono text-slate-400 line-through">EAAG…temporário</Fake>
              <span className="ml-2 rounded-full bg-red-100 px-1.5 py-px text-[9px] font-semibold text-red-700">Expira em 24h. Não use</span>
            </span>
          </div>
        </div>
      </Browser>
    ),
  },
  {
    title: 'Abra “Usuários do sistema”',
    body: (
      <>
        No Meta Business Suite, vá em <strong>Configurações do negócio &gt; Usuários &gt; Usuários do sistema</strong> e clique em <strong>Adicionar</strong>. É esse usuário que gera o token permanente.
      </>
    ),
    link: { href: META_LINKS.systemUsers, label: 'Abrir Usuários do sistema' },
    mock: (
      <Browser url="business.facebook.com/settings/system-users">
        <div className="flex gap-4">
          <div className="w-32 space-y-1.5 border-r border-slate-200 pr-3 text-slate-500">
            <p className="font-semibold text-slate-800">Usuários</p>
            <p className="pl-2">Pessoas</p>
            <p className="pl-2">
              <Spot label="Aqui" className="px-1 text-slate-800">Usuários do sistema</Spot>
            </p>
            <p className="pl-2">Parceiros</p>
          </div>
          <div className="flex-1">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-semibold">Usuários do sistema</p>
              <Spot label="Clique"><MetaButton>Adicionar</MetaButton></Spot>
            </div>
            <p className="text-slate-400">Nenhum usuário do sistema ainda.</p>
          </div>
        </div>
      </Browser>
    ),
  },
  {
    title: 'Crie o usuário com função Admin',
    body: (
      <>
        Dê um nome (por exemplo, &quot;Orçamento na Hora&quot;) e escolha a função <strong>Admin</strong>. Depois clique em <strong>Criar usuário do sistema</strong>.
      </>
    ),
    mock: (
      <Browser url="business.facebook.com/settings/system-users">
        <div className="mx-auto max-w-xs rounded-lg border border-slate-200 p-3 shadow">
          <p className="mb-2 text-sm font-semibold">Criar usuário do sistema</p>
          <p className="mb-1 text-slate-500">Nome</p>
          <Fake className="mb-2 w-full">Orçamento na Hora</Fake>
          <p className="mb-1 text-slate-500">Função</p>
          <div className="mb-3">
            <Spot label="Escolha"><Fake className="w-40">Admin ▾</Fake></Spot>
          </div>
          <MetaButton>Criar usuário do sistema</MetaButton>
        </div>
      </Browser>
    ),
  },
  {
    title: 'Dê acesso ao app e ao WhatsApp',
    body: (
      <>
        Com o usuário selecionado, clique em <strong>Atribuir ativos</strong>. Em <strong>Apps</strong>, escolha o seu app; em <strong>Contas do WhatsApp Business</strong>, escolha a sua conta. Ative <strong>Controle total</strong> nos dois e salve.
      </>
    ),
    mock: (
      <Browser url="business.facebook.com/settings/system-users › Atribuir ativos">
        <div className="mb-3 flex gap-4 border-b border-slate-200 pb-1.5 text-slate-500">
          <span className="border-b-2 border-blue-600 pb-1 font-semibold text-slate-800">Apps</span>
          <span className="pb-1">Contas do WhatsApp Business</span>
        </div>
        <div className="space-y-2.5">
          <div className="flex items-center justify-between rounded border border-slate-200 p-2">
            <span className="font-medium">Seu app</span>
            <Spot label="Ative"><Check>Controle total</Check></Spot>
          </div>
          <div className="flex items-center justify-between rounded border border-slate-200 p-2">
            <span className="font-medium">Sua conta do WhatsApp Business</span>
            <Spot label="Ative"><Check>Controle total</Check></Spot>
          </div>
        </div>
      </Browser>
    ),
  },
  {
    title: 'Gere o token com as permissões certas',
    body: (
      <>
        Clique em <strong>Gerar token</strong>, escolha o seu app e marque <code>whatsapp_business_messaging</code> e <code>whatsapp_business_management</code>. Se a Meta perguntar a expiração, escolha <strong>Nunca</strong>.
      </>
    ),
    mock: (
      <Browser url="business.facebook.com/settings/system-users › Gerar token">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-20 text-slate-500">App</span>
            <Fake className="w-40">Seu app ▾</Fake>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-20 text-slate-500">Expiração</span>
            <Spot label="Escolha"><Fake>◉ Nunca</Fake></Spot>
          </div>
          <p className="pt-1 text-slate-500">Permissões</p>
          <div className="space-y-1.5 pl-1">
            <Spot label="Marque" className="py-0.5 pr-9 pl-1"><Check><code>whatsapp_business_messaging</code></Check></Spot>
            <br />
            <Spot label="Marque" className="py-0.5 pr-9 pl-1"><Check><code>whatsapp_business_management</code></Check></Spot>
          </div>
          <div className="pt-1"><MetaButton>Gerar token</MetaButton></div>
        </div>
      </Browser>
    ),
  },
  {
    title: 'Copie o token e cole aqui',
    body: (
      <>
        Copie o token <strong>na hora</strong>: a Meta não mostra de novo. Depois, cole os três dados no formulário desta página e clique em <strong>Conectar WhatsApp</strong>. O token fica guardado criptografado.
      </>
    ),
    mock: (
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <Browser url="business.facebook.com › Token gerado">
          <p className="mb-1 text-slate-500">Seu token</p>
          <Spot label="Copie"><Fake className="font-mono">EAAG9x…K2ZB</Fake></Spot>
          <p className="mt-3 rounded bg-amber-50 p-1.5 text-amber-800">Salve agora. Você não poderá ver este token de novo.</p>
        </Browser>
        <ArrowRight className="text-primary size-5" aria-hidden />
        <div className="bg-card rounded-lg border p-3 text-[11px]" aria-hidden>
          <p className="mb-1 font-medium">Token de acesso</p>
          <Spot label="Cole"><span className="bg-background inline-block rounded border px-2 py-1 tracking-widest">••••••••••</span></Spot>
          <span className="bg-primary text-primary-foreground mt-3 block rounded px-2 py-1 text-center font-medium">Conectar WhatsApp</span>
        </div>
      </div>
    ),
  },
]

export function TokenGuideModal({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [index, setIndex] = useState(0)
  const step = steps[index]
  const last = index === steps.length - 1

  function change(next: boolean) {
    if (!next) setIndex(0)
    onOpenChange(next)
  }

  return (
    <Modal
      open={open}
      onOpenChange={change}
      className="max-w-2xl"
      title="Como conectar com um token que não expira"
      description={`Passo ${index + 1} de ${steps.length}`}
      footer={
        <>
          {index > 0 && <Button variant="outline" onClick={() => setIndex(index - 1)}>Voltar</Button>}
          <Button onClick={() => (last ? change(false) : setIndex(index + 1))}>{last ? 'Entendi' : 'Próximo'}</Button>
        </>
      }
    >
      <div className="space-y-4">
        {step.mock}
        <div className="space-y-2">
          <h3 className="font-semibold">{step.title}</h3>
          <p className="text-muted-foreground text-sm leading-relaxed">{step.body}</p>
          {step.link && (
            <a href={step.link.href} target="_blank" rel="noreferrer" className="text-primary inline-flex items-center gap-1 text-sm font-medium underline underline-offset-2">
              {step.link.label} <ExternalLink className="size-3" aria-hidden />
            </a>
          )}
        </div>
        <p className="text-muted-foreground text-xs">Ilustração simplificada: os menus da Meta podem mudar de nome ou de lugar. Procure pelo texto em destaque.</p>
      </div>
    </Modal>
  )
}
