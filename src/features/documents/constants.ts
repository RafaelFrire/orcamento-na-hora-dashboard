import type { Branding, FontKey, StylePreset, TemplateCategory } from './types'

export const categories: { key: TemplateCategory; label: string; description: string }[] = [
  { key: 'orcamento', label: 'Orçamentos comerciais', description: 'Propostas completas ou simples (só serviços e valores), com condições e validade.' },
  { key: 'contrato', label: 'Contratos e documentos', description: 'Contratos, termos, garantias e recibos. Em uso, o PDF sai só com o documento, sem tabela de itens.' },
]

export const fonts: Record<FontKey, { label: string; stack: string }> = {
  inter: { label: 'Inter — limpa e moderna', stack: "'Inter', Helvetica, Arial, sans-serif" },
  montserrat: { label: 'Montserrat — geométrica', stack: "'Montserrat', Helvetica, Arial, sans-serif" },
  playfair: { label: 'Playfair Display — elegante', stack: "'Playfair Display', Georgia, serif" },
  georgia: { label: 'Georgia — clássica', stack: "Georgia, 'Times New Roman', serif" },
  arial: { label: 'Arial — neutra', stack: 'Arial, Helvetica, sans-serif' },
}

export interface PresetDef {
  label: string
  description: string
  colors: Pick<Branding, 'primary' | 'secondary' | 'accent' | 'font'>
}

export const presets: Record<StylePreset, PresetDef> = {
  minimalista: { label: 'Minimalista', description: 'Muito espaço em branco e linhas finas.', colors: { primary: '#2b2d31', secondary: '#6b7078', accent: '#F28A0B', font: 'inter' } },
  moderno: { label: 'Moderno', description: 'Faixa lateral e tabela suave.', colors: { primary: '#1f2937', secondary: '#4b5563', accent: '#F28A0B', font: 'montserrat' } },
  corporativo: { label: 'Corporativo', description: 'Cabeçalho em bloco de cor sólida.', colors: { primary: '#1f3a5f', secondary: '#3d5a80', accent: '#F28A0B', font: 'arial' } },
  premium: { label: 'Premium', description: 'Cabeçalho escuro com detalhes dourados.', colors: { primary: '#070B14', secondary: '#3a3d44', accent: '#F28A0B', font: 'playfair' } },
  classico: { label: 'Clássico', description: 'Centralizado, serifado e com moldura.', colors: { primary: '#4a2f27', secondary: '#7a5c52', accent: '#a8813b', font: 'georgia' } },
}

export const variables: { key: string; label: string; hint: string }[] = [
  { key: 'empresa_nome', label: 'Nome da empresa', hint: 'Nome comercial definido na identidade visual.' },
  { key: 'empresa_cnpj', label: 'CNPJ da empresa', hint: 'CNPJ cadastrado na identidade visual.' },
  { key: 'cliente_nome', label: 'Nome do cliente', hint: 'Nome do cliente do orçamento.' },
  { key: 'cliente_documento', label: 'Documento do cliente', hint: 'CPF ou CNPJ do cliente.' },
  { key: 'cliente_endereco', label: 'Endereço do cliente', hint: 'Endereço completo do cliente.' },
  { key: 'cliente_telefone', label: 'Telefone do cliente', hint: 'Telefone cadastrado do cliente.' },
  { key: 'cliente_email', label: 'E-mail do cliente', hint: 'E-mail cadastrado do cliente.' },
  { key: 'empresa_endereco', label: 'Endereço da empresa', hint: 'Endereço da identidade visual.' },
  { key: 'empresa_telefone', label: 'Telefone da empresa', hint: 'Telefone da identidade visual.' },
  { key: 'empresa_email', label: 'E-mail da empresa', hint: 'E-mail da identidade visual.' },
  { key: 'local_servico', label: 'Local do serviço', hint: 'Endereço onde o serviço será feito.' },
  { key: 'data_servico', label: 'Data do serviço', hint: 'Data e hora combinadas para o serviço.' },
  { key: 'validade_orcamento', label: 'Validade', hint: 'Data até a qual o orçamento é válido.' },
  { key: 'data_emissao', label: 'Data de emissão', hint: 'Data em que o documento é gerado.' },
  { key: 'numero_orcamento', label: 'Número do orçamento', hint: 'Numeração sequencial do orçamento.' },
  { key: 'valor_total', label: 'Valor total', hint: 'Soma dos itens já com descontos.' },
  { key: 'descricao_servicos', label: 'Descrição dos serviços', hint: 'Lista dos serviços e produtos do orçamento.' },
]
