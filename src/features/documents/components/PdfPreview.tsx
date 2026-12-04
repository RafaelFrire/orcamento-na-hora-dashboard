import { Download, Loader2, Maximize2, X } from 'lucide-react'
import { Dialog as D } from 'radix-ui'
import { useEffect, useRef, useState } from 'react'

import { Button } from '@/components/ui/button'
import { errorMessage } from '@/hooks/useApi'
import { downloadBlob } from '@/services/files'

import { documentService } from '../documentService'
import type { DocumentConfig, DocumentTemplate } from '../types'

interface Props {
  config: DocumentConfig
  template: DocumentTemplate
}

/**
 * PDF de exemplo gerado pela API com a configuração em edição (mesmo gerador dos
 * orçamentos reais), no lugar de um desenho aproximado: o que se vê é o que sai.
 */
function usePreviewPdf({ config, template }: Props) {
  const [blob, setBlob] = useState<Blob | null>(null)
  const [url, setUrl] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const seq = useRef(0)

  // Só o que influencia o PDF; a seleção do cartão em si não deve disparar nova geração.
  const { branding, settings, templates, defaults } = config
  const key = JSON.stringify({ branding, settings, templates, defaults, id: template.id })

  useEffect(() => {
    const mine = ++seq.current
    setLoading(true)
    const timer = setTimeout(() => {
      documentService
        .preview({ branding, settings, templates, defaults }, template.id)
        .then((b) => {
          if (mine !== seq.current) return
          setBlob(b)
          setUrl((old) => {
            if (old) URL.revokeObjectURL(old)
            return URL.createObjectURL(new Blob([b], { type: 'application/pdf' }))
          })
          setError(null)
        })
        .catch((e) => mine === seq.current && setError(errorMessage(e)))
        .finally(() => mine === seq.current && setLoading(false))
    }, 600)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  useEffect(() => () => setUrl((old) => (old ? (URL.revokeObjectURL(old), null) : old)), [])

  // Contratos e termos saem como anexo: abre direto na página deles.
  const src = url ? `${url}#toolbar=0&navpanes=0${template.category === 'contrato' ? '&page=2' : ''}` : null
  return { blob, src, loading, error }
}

function Frame({ src, landscape, title }: { src: string | null; landscape: boolean; title: string }) {
  return (
    <div className="bg-background w-full overflow-hidden rounded-sm shadow-[0_8px_30px_rgba(23,25,29,0.18)] ring-1 ring-black/5" style={{ aspectRatio: landscape ? '297 / 210' : '210 / 297' }}>
      {src ? <iframe title={title} src={src} className="size-full border-0" /> : null}
    </div>
  )
}

export function PdfPreview(props: Props) {
  const [full, setFull] = useState(false)
  const { blob, src, loading, error } = usePreviewPdf(props)
  const landscape = props.config.settings.orientation === 'landscape'
  const title = `Pré-visualização de ${props.template.name}`

  const download = () => blob && downloadBlob(blob, 'exemplo.pdf')

  return (
    <div className="bg-card flex flex-col overflow-hidden rounded-xl border">
      <div className="flex items-center justify-between gap-2 border-b px-4 py-2.5">
        <div>
          <p className="text-sm font-semibold">Pré-visualização</p>
          <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
            {loading && <Loader2 className="size-3 animate-spin" />}
            PDF real · dados de exemplo
          </p>
        </div>
        <div className="flex gap-1">
          <Button variant="ghost" size="icon-sm" aria-label="Tela cheia" title="Visualizar em tela cheia" disabled={!src} onClick={() => setFull(true)}>
            <Maximize2 />
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label="Baixar PDF de exemplo" title="Baixar PDF de exemplo" disabled={!blob} onClick={download}>
            <Download />
          </Button>
        </div>
      </div>
      <div className="bg-muted/70 max-h-[calc(100vh-14rem)] overflow-y-auto p-4">
        {error && (
          <p role="alert" className="text-destructive mb-3 text-xs">
            Não foi possível atualizar a prévia: {error}
          </p>
        )}
        {src ? <Frame src={src} landscape={landscape} title={title} /> : <div className="text-muted-foreground flex aspect-[210/297] items-center justify-center text-xs">{loading ? 'Gerando prévia…' : 'Prévia indisponível.'}</div>}
      </div>
      <div className="flex gap-2 border-t p-3">
        <Button variant="outline" size="sm" className="flex-1" disabled={!src} onClick={() => setFull(true)}>
          <Maximize2 /> Tela cheia
        </Button>
        <Button variant="outline" size="sm" className="flex-1" disabled={!blob} onClick={download}>
          <Download /> Baixar PDF de exemplo
        </Button>
      </div>

      <D.Root open={full} onOpenChange={setFull}>
        <D.Portal>
          <D.Overlay className="fixed inset-0 z-50 bg-black/70" />
          <D.Content className="fixed inset-4 z-50 flex flex-col overflow-hidden rounded-xl bg-[#2a2c31] shadow-2xl outline-none">
            <div className="flex items-center justify-between px-5 py-3 text-white">
              <div>
                <D.Title className="text-sm font-semibold">{props.template.name}</D.Title>
                <D.Description className="text-xs text-white/60">PDF real com dados de exemplo</D.Description>
              </div>
              <div className="flex items-center gap-2">
                <Button size="sm" disabled={!blob} onClick={download}>
                  <Download /> Baixar PDF de exemplo
                </Button>
                <D.Close asChild>
                  <Button variant="ghost" size="icon-sm" aria-label="Fechar" className="text-white hover:bg-white/10 hover:text-white">
                    <X />
                  </Button>
                </D.Close>
              </div>
            </div>
            <div className="flex-1 px-6 pb-6">{src && <iframe title={`${title} em tela cheia`} src={src} className="size-full rounded-md border-0 bg-white" />}</div>
          </D.Content>
        </D.Portal>
      </D.Root>
    </div>
  )
}
