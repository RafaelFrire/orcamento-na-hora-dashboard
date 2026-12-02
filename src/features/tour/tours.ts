import { matchPath } from 'react-router-dom'

/** Evento para reabrir a dica da página atual (botão "?" no cabeçalho). */
export const OPEN_TOUR_EVENT = 'open-product-tour'

export interface TourStep {
  /** Seletor CSS do elemento a destacar. Sem ele, o passo aparece centralizado. */
  target?: string
  title: string
  text: string
  /** Se o elemento não existir na tela (ex.: sem permissão), o passo é pulado. */
  optional?: boolean
}

export interface PageTourDef {
  id: string
  /** Rota (padrão do react-router) em que o tour vale. */
  path: string
  steps: TourStep[]
  /** Sugestão de próxima página, mostrada no último passo. */
  next?: { to: string; label: string }
}

export const tours: PageTourDef[] = [
  {
    id: 'dashboard',
    path: '/',
    next: { to: '/catalogo', label: 'Começar pelo Catálogo' },
    steps: [
      {
        title: 'Bem-vindo ao Orçamento na Hora',
        text: 'Cada tela tem uma dica como esta, que aparece só na primeira visita e destaca o que você precisa usar. Para rever depois, clique no ? no topo da página. Vamos começar pelo painel.',
      },
      {
        target: '[data-tour="sidebar"]',
        title: 'Menu principal',
        text: 'A ordem ideal para começar é Catálogo, Clientes, Novo orçamento e WhatsApp. Ao abrir cada página, você recebe a dica dela.',
      },
      {
        target: '[data-tour="getting-started"]',
        optional: true,
        title: 'Primeiros passos',
        text: 'Este guia mostra o que falta para o seu primeiro orçamento: cadastrar um produto, um cliente e criar a proposta. Se quiser praticar antes, use "Criar dados de exemplo" para gerar um cliente de teste e um item de exemplo.',
      },
      {
        target: '[data-tour="page-actions"]',
        title: 'Período e novo orçamento',
        text: 'Escolha o período que quer analisar. Quando quiser criar uma proposta, o botão de novo orçamento fica sempre aqui.',
      },
      {
        target: '[data-tour="kpis"]',
        title: 'Seus números',
        text: 'Total de orçamentos, valor orçado, valor aprovado e clientes no período escolhido. Orçamentos cancelados não entram na conta.',
      },
      {
        target: '[data-tour="agenda"]',
        title: 'Sua agenda',
        text: 'Os serviços de hoje ou dos próximos 7 dias, pela data informada em cada orçamento. Para ver o mês inteiro, abra o Calendário.',
      },
      {
        target: '[data-tour="evolution"]',
        title: 'Evolução e fechamento',
        text: 'Acompanhe a evolução ao longo do tempo. Marque quando o cliente fechar ou recusar, para a taxa de fechamento refletir a realidade.',
      },
    ],
  },
  {
    id: 'catalogo',
    path: '/catalogo',
    next: { to: '/clientes', label: 'Ir para Clientes' },
    steps: [
      {
        target: '[data-tour="page-actions"]',
        optional: true,
        title: 'Cadastre seus itens',
        text: 'Clique em "+ Adicionar item" para cadastrar seu primeiro produto ou serviço, ou use "Importar modelo" para começar com uma lista pronta do seu nicho. Os itens do catálogo são a base de todo orçamento.',
      },
      {
        target: '[data-tour="page-actions"]',
        optional: true,
        title: 'Organize por categoria',
        text: 'No formulário do item, escolha o segmento e a categoria. Se a categoria que você precisa ainda não existe, clique em "+ Nova categoria" logo abaixo do campo e ela já fica selecionada.',
      },
      {
        target: '[data-tour="list"]',
        title: 'Sua lista',
        text: 'Pesquise e filtre por categoria aqui. No menu de ações de cada linha você edita ou exclui o item. Novos orçamentos partem do preço cadastrado.',
      },
    ],
  },
  {
    id: 'clientes',
    path: '/clientes',
    next: { to: '/orcamentos/novo', label: 'Criar um orçamento' },
    steps: [
      {
        target: '[data-tour="page-actions"]',
        title: 'Cadastre seus clientes',
        text: 'Clique em "+ Novo cliente" e informe nome e telefone. E-mail, CPF/CNPJ e endereço são opcionais. Ao montar um orçamento, basta escolher o cliente. Também dá para cadastrar direto de uma conversa do WhatsApp.',
      },
      {
        target: '[data-tour="list"]',
        title: 'Sua base de clientes',
        text: 'Busque por nome, e-mail ou telefone. Use "Editar" para completar o cadastro (CPF/CNPJ, endereço) e "Ver detalhes" para abrir a ficha com o histórico de orçamentos. Se criou o cliente de teste, pode editá-lo ou usá-lo no seu primeiro orçamento.',
      },
    ],
  },
  {
    id: 'calendario',
    path: '/calendario',
    next: { to: '/orcamentos/novo', label: 'Criar um orçamento' },
    steps: [
      {
        target: '[data-tour="calendar-toolbar"]',
        title: 'Dia, semana ou mês',
        text: 'Troque a visão, navegue entre os períodos e volte para hoje com um clique.',
      },
      {
        target: '[data-tour="calendar-grid"]',
        title: 'Seus serviços agendados',
        text: 'Cada orçamento aparece na data do serviço combinada com o cliente. Clique num serviço para ver endereço, telefone e o PDF.',
      },
      {
        target: '[data-tour="page-actions"]',
        title: 'Novo orçamento',
        text: 'Ao gerar um orçamento você informa a data do serviço, e ele entra aqui automaticamente.',
      },
    ],
  },
  {
    id: 'orcamentos',
    path: '/orcamentos',
    next: { to: '/whatsapp', label: 'Conectar o WhatsApp' },
    steps: [
      {
        target: '[data-tour="page-actions"]',
        title: 'Novo orçamento',
        text: 'Crie uma proposta nova por aqui. Você pode montar manualmente ou descrever o serviço e deixar a IA preencher o rascunho.',
      },
      {
        target: '[aria-label="Buscar por cliente ou número"]',
        title: 'Encontre rápido',
        text: 'Busque por cliente ou número e filtre por período e situação ao lado.',
      },
      {
        target: '[data-tour="list"]',
        title: 'Acompanhe cada orçamento',
        text: 'No menu de ações de cada linha você abre o PDF, envia ao cliente e marca se ele fechou ou não. Isso alimenta a taxa de fechamento do painel.',
      },
    ],
  },
  {
    id: 'orcamento-novo',
    path: '/orcamentos/novo',
    next: { to: '/whatsapp', label: 'Conectar o WhatsApp' },
    steps: [
      {
        target: '[data-tour="ai-box"]',
        title: 'Preencha com IA',
        text: 'Descreva o serviço em texto ou áudio, ou gere a partir de uma conversa. A IA monta um rascunho com cliente, itens e dados. Nada é salvo até você clicar em "Gerar orçamento".',
      },
      {
        target: '[data-tour="quote-step-1"]',
        title: '1. Cliente e dados do serviço',
        text: 'Escolha um cliente existente ou cadastre um novo. CPF/CNPJ, e-mail, endereço e data valem só para este orçamento: o cadastro não muda.',
      },
      {
        target: '[data-tour="quote-step-2"]',
        title: '2. Produtos e serviços',
        text: 'Pesquise no catálogo e adicione os itens. Se o item ainda não existe, cadastre-o antes em Catálogo.',
      },
      {
        target: '[data-tour="quote-step-3"]',
        title: '3. Revise os itens',
        text: 'Ajuste quantidade e valor unitário. Itens sugeridos pela IA com baixa confiança aparecem em destaque para você conferir.',
      },
      {
        target: '[data-tour="quote-summary"]',
        title: 'Gere o orçamento',
        text: 'Confira o total e clique em "Gerar orçamento". Depois você visualiza o PDF e envia ao cliente pelo WhatsApp.',
      },
    ],
  },
  {
    id: 'whatsapp',
    path: '/whatsapp',
    next: { to: '/conversas', label: 'Ver as Conversas' },
    steps: [
      {
        target: '[data-tour="wa-token-warning"]',
        optional: true,
        title: 'Use um token permanente',
        text: 'O token temporário da Meta expira em 24 horas e, quando isso acontece, o WhatsApp para de enviar e receber. Gere um token de Usuário do sistema, que não expira.',
      },
      {
        target: '[data-tour="wa-guide"]',
        optional: true,
        title: 'Onde pegar os dados',
        text: 'Este guia em texto traz os links diretos para a Meta. Se preferir ver onde clicar, o botão "Ver passo a passo visual" do aviso abre o guia ilustrado.',
      },
      {
        target: '[data-tour="wa-form"]',
        optional: true,
        title: 'Cole os três dados',
        text: 'Phone number ID, WhatsApp Business Account ID e o token. Eles são validados na Meta antes de salvar e o token fica guardado criptografado.',
      },
      {
        target: '[data-tour="wa-webhook"]',
        title: 'Webhook na Meta',
        text: 'Depois de conectar, cadastre esta URL no painel da Meta e assine o campo "messages". É isso que faz as mensagens dos clientes chegarem em Conversas.',
      },
    ],
  },
  {
    id: 'conversas',
    path: '/conversas',
    next: { to: '/documentos', label: 'Personalizar documentos' },
    steps: [
      {
        target: '[aria-label="Lista de conversas"]',
        title: 'Suas conversas',
        text: 'Todas as conversas do WhatsApp conectado aparecem aqui, com o contador de mensagens não lidas. Busque por nome ou telefone.',
      },
      {
        target: '[aria-label="Mensagem"]',
        optional: true,
        title: 'Responda por aqui',
        text: 'Envie texto ou anexos. Depois de 24 horas sem mensagem do cliente, a Meta só permite responder quando ele escrever de novo.',
      },
    ],
  },
  {
    id: 'documentos',
    path: '/documentos',
    steps: [
      {
        target: '[role="tablist"]',
        title: 'Personalize seu PDF',
        text: 'Escolha o modelo, coloque sua logo e cores, ajuste o documento e o conteúdo. O resultado aparece na pré-visualização ao lado.',
      },
      {
        target: '[data-tour="page-actions"]',
        optional: true,
        title: 'Salve as alterações',
        text: 'As mudanças só valem para os próximos PDFs depois de salvas.',
      },
    ],
  },
  {
    id: 'planos',
    path: '/planos',
    steps: [
      {
        target: '[data-tour="plan-usage"]',
        title: 'Seu consumo',
        text: 'Acompanhe quanto do plano já foi usado. Orçamentos e rascunhos com IA renovam a cada ciclo; usuários e itens do catálogo contam o total da conta.',
      },
      {
        target: '[data-tour="plan-change"]',
        optional: true,
        title: 'Trocar de plano',
        text: 'Aqui você assina ou troca de plano. O upgrade vale na hora e o downgrade, na próxima renovação. Os planos só aparecem quando você pede.',
      },
    ],
  },
  {
    id: 'configuracoes',
    path: '/configuracoes',
    steps: [
      {
        target: '[data-tour="page-header"]',
        title: 'Configurações',
        text: 'Dados da sua conta e preferências. A validade e as condições comerciais dos orçamentos também são ajustadas aqui.',
      },
    ],
  },
]

export function findTour(pathname: string): PageTourDef | null {
  return tours.find((t) => matchPath({ path: t.path, end: true }, pathname)) ?? null
}
