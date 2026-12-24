/**
 * Declarative public data module for A Máquina Mente — Hub de Soluções Abertas.
 *
 * To publish live destinations or update catalog/roadmap entries, edit only
 * this file without touching HTML templates, CSS tokens, or UI bindings.
 */

export const SITE_CONFIG = {
	brandName: "A Máquina Mente",
	toolOneRelativePath: "../qr-estatico-permanente/",
	externalUrls: {
		toolOneLive: null,
		toolOneRepo: null,
		toolOneVideo: null,
		hubRepo: null,
		youtubeChannel: null,
		telegramCommunity: null,
		voluntarySupport: null,
	},
};

export const SECTION_IDS = [
	"ferramentas",
	"agenda-publica",
	"servicos-sob-medida",
	"apoiar",
];

export const DIAGNOSTIC_ENV_DEFAULT = "Ainda não sei";
export const SUPPORT_AMOUNT_DEFAULT = "50";

export const ANCHORING_METRICS = {
	initial: {
		avg: 0,
		max: 0,
		count: 0,
		badgeClass: "status-pill",
		withDot: false,
		badgeText: "Ainda sem registros — seja o primeiro apoiador",
	},
	populated: {
		avg: 45,
		max: 250,
		count: 18,
		badgeClass: "status-pill status-pill--warn",
		withDot: true,
		badgeText:
			"Simulação visual do protótipo — exemplo ilustrativo de formatação (não representa dados reais)",
	},
};

export const SUPPORT_CONFIRMATION_NOTE =
	"Nota do protótipo: Na publicação estática em produção, esta confirmação apresenta a instrução institucional oficial de apoio direto, sem gateways invasivos e sem rastreadores.";

export const FEATURED_PROJECT = {
	id: 1,
	code: "#1",
	status: "available",
	title: "Gerador Permanente de QR Code Estático (Sem PIX)",
	routePath: SITE_CONFIG.toolOneRelativePath,
	keywords:
		"qr code estatico permanente sem pix url whatsapp wi-fi wifi vcard cartao visita texto simples svg png pdf grafica impressao iso 18004 offline navegador",
};

export const ROADMAP_PROJECTS = [
	{
		id: 2,
		code: "#2",
		wave: "launch",
		waveLabel: "Onda de Lançamento",
		platform: "Navegador (Offline)",
		title: "Corretor de Planilhas Quebradas no Excel",
		description:
			"Corrige acentos corrompidos (como Ã§Ã£o), colunas fora de lugar e números longos de CPF, CNPJ e chaves de NF-e que viram 3,52E+43 ao abrir no Excel — processado 100% offline no navegador.",
		keywords:
			"planilhas quebradas excel acentos corrompidos cpf cnpj chave nfe notacao cientifica separador colunas csv navegador offline",
	},
	{
		id: 3,
		code: "#3",
		wave: "launch",
		waveLabel: "Onda de Lançamento",
		platform: "Navegador (Offline)",
		title: "Estúdio Offline em Lote para Fotos de Produto",
		description:
			"Remoção local de fundo, conversão de WebP para JPG ou PNG e redimensionamento com compressão em lote no navegador, calibrado para notebooks comuns de escritório sem travar.",
		keywords:
			"fotos produto imagem remover fundo webp jpg png lote redimensionamento compressao catalogo loja e-commerce notebook escritorio",
	},
	{
		id: 4,
		code: "#4",
		wave: "launch",
		waveLabel: "Onda de Lançamento",
		platform: "Navegador (Offline)",
		title: "Consolidador Offline de XML (NFS-e Nacional + NF-e)",
		description:
			"Leitura local de arquivos XML já baixados para visualização de DANFSe e geração de planilha organizada de conferência e preparação CBS/IBS, sem pedir certificado digital A1 ou A3.",
		keywords:
			"xml nfse nacional nfe nota fiscal danfse planilha cbs ibs contabilidade impostos sem certificado a1 a3 offline",
	},
	{
		id: 5,
		code: "#5",
		wave: "backlog",
		waveLabel: "Backlog Inicial",
		platform: "Navegador (Offline)",
		title:
			"Exportador Offline de Backup do WhatsApp (.txt/.zip) para PDF Pesquisável",
		description:
			"Converte backups oficiais exportados pelo próprio usuário (.txt ou .zip) em documento PDF limpo, organizado e pesquisável no formato brasileiro DD/MM/AAAA, sem uso de bots.",
		keywords:
			"whatsapp backup conversa txt zip pdf pesquisavel data dd/mm/aaaa comprovante atendimento sem bots",
	},
	{
		id: 6,
		code: "#6",
		wave: "backlog",
		waveLabel: "Backlog Inicial",
		platform: "Navegador (Offline)",
		title: "Gerador Offline de Orçamento e Proposta Comercial em PDF",
		description:
			"Monta propostas e orçamentos de página única limpa em pt-BR com CPF/CNPJ, condições claras, validade e valor escrito também por extenso — sem marca d’água e sem login.",
		keywords:
			"orcamento proposta comercial pdf pagina unica cpf cnpj valor por extenso autonomo prestador servico sem marca dagua",
	},
	{
		id: 7,
		code: "#7",
		wave: "backlog",
		waveLabel: "Backlog Inicial",
		platform: "Navegador (Offline)",
		title:
			"Recortador Offline Ilimitado de Etiquetas 100×150 mm de Marketplace",
		description:
			"Ajusta folhas de envio do Mercado Livre, Shopee e Correios para impressão térmica 100×150 mm com remoção opcional da Declaração de Conteúdo, sem enviar dados de clientes.",
		keywords:
			"etiquetas envio 100x150 termica zebra mercado livre shopee correios declaracao conteudo marketplace e-commerce",
	},
	{
		id: 8,
		code: "#8",
		wave: "backlog",
		waveLabel: "Backlog Inicial",
		platform: "Extensão Auditada",
		title:
			"Captura de Rolagem Aninhada, Tarja LGPD Irreversível e PDF Vetorial",
		description:
			"Extensão aberta e auditada para capturar páginas longas, sistemas internos e conversas completas de IA, aplicando tarja irreversível LGPD e salvando em PDF vetorial com texto selecionável.",
		keywords:
			"captura tela print rolagem longa aninhada tarja lgpd ocultacao dados sensiveis conversas ia pdf vetorial extensao",
	},
	{
		id: 9,
		code: "#9",
		wave: "backlog",
		waveLabel: "Backlog Inicial",
		platform: "Desktop Windows",
		title:
			"Extrator Offline em Lote de OCR e Tabelas de PDF Escaneado para Excel",
		description:
			"Aplicativo desktop para Windows dedicado a ler em lote notas, recibos e extratos escaneados como imagem (OCR), extraindo tabelas direto para o Excel sem nuvem.",
		keywords:
			"ocr pdf escaneado imagem tabela para excel lote notas recibos extratos aplicativo desktop windows",
	},
	{
		id: 10,
		code: "#10",
		wave: "backlog",
		waveLabel: "Backlog Inicial",
		platform: "Decisão por Voto",
		title: "Comparador Visual Offline de PDF ou Auditor de Fórmulas Excel",
		description:
			"Ferramenta de foco único a definir pelo voto direto da audiência: comparação lado a lado entre versões de documentos PDF ou auditoria visual de fórmulas e erros em planilhas Excel.",
		keywords:
			"comparador visual pdf versoes contrato auditor formulas excel voto audiencia escolha",
	},
];

export const ROUTE_CONFIGS = {
	"open-tool-1": {
		title: "Abrir Ferramenta #1 — QR Code Estático Permanente",
		badge: "Unidade Aprovada #1",
		description:
			"Esta ação navega diretamente para a aplicação independente do Gerador Permanente de QR Code Estático (Sem PIX), publicada como unidade estática separada para manter carregamento instantâneo e funcionamento 100% offline.",
		routeText: SITE_CONFIG.toolOneRelativePath,
		copyValue: SITE_CONFIG.toolOneRelativePath,
		copyButtonLabel: "Copiar rota relativa",
		note: "Zero login · Zero redirecionamento · Exportação vetorial SVG, PNG e PDF.",
	},
	"github-tool-1": {
		title: "Código-Fonte Aberto (Licença MIT)",
		badge: "Repositório Público",
		description:
			"Todo o código das ferramentas públicas da A Máquina Mente é aberto, auditável e livre de dependências ocultas, permitindo uso local permanente e inspeção técnica independente.",
		routeText:
			"Repositório público do projeto qr-estatico-permanente (rota vinculada na publicação)",
		copyValue:
			"A Máquina Mente — Projeto #1: Gerador Permanente de QR Code Estático (MIT)",
		copyButtonLabel: "Copiar referência do projeto",
		note: "Licença MIT: uso comercial e pessoal livre, sem travas proprietárias.",
	},
	"video-tool-1": {
		title: "Vídeo de Demonstração e Votação no Canal",
		badge: "Canal A Máquina Mente",
		description:
			"O vídeo oficial do Projeto #1 mostra o uso prático para pequenos negócios, explica por que códigos estáticos nunca expiram após impressos e concentra nos comentários a votação aberta para os próximos lançamentos.",
		routeText: "Canal YouTube: A Máquina Mente · Vídeo Projeto #1",
		copyValue: "Quero votar na próxima ferramenta aberta da A Máquina Mente!",
		copyButtonLabel: "Copiar lembrete de voto",
		note: "Deixe seu voto nos comentários do vídeo para priorizar os itens #2 a #10.",
	},
	"youtube-voting": {
		title: "Como Votar pela Fila Pública no YouTube",
		badge: "Votação Coletiva",
		description:
			"Para ajudar a definir qual ferramenta gratuita sobe na fila de produção, comente nos vídeos do canal informando o número do projeto (#2 a #10) e o impacto prático no seu trabalho.",
		routeText:
			'Modelo sugerido: "Voto no #2 (Corretor de Planilhas Quebradas no Excel) — enfrento esse problema toda semana."',
		copyValue:
			"Voto no #2 (Corretor de Planilhas Quebradas no Excel) — enfrento esse problema toda semana.",
		copyButtonLabel: "Copiar modelo de comentário",
		note: "Dores coletivas recorrentes entram na fila aberta; fluxos exclusivos de uma empresa vão para Serviços Sob Medida.",
	},
	"telegram-community": {
		title: "Comunidade Aberta no Telegram",
		badge: "Telegram Oficial",
		description:
			"Canal público para receber avisos de novos lançamentos abertos, votar nas enquetes de desempate da Agenda Pública e encaminhar resumos da Triagem Sob Medida.",
		routeText:
			"Comunidade Oficial Telegram — A Máquina Mente (rota conectada na implantação)",
		copyValue: "Comunidade Aberta A Máquina Mente — Telegram",
		copyButtonLabel: "Copiar identificação do canal",
		note: "Acesso livre, sem robôs não oficiais e sem spam.",
	},
	"sponsorship-inquiry": {
		title: "Diretrizes para Patrocínios e Divulgação Alinhada",
		badge: "Parcerias Comerciais",
		description:
			"Aceitamos consultas de empresas cujos produtos ou serviços respeitem o consumidor brasileiro, não utilizem práticas enganosas e agreguem valor técnico real a profissionais e pequenos negócios.",
		routeText:
			"Assunto para contato comercial: [Patrocínio Alinhado] Nome da Empresa + Produto + Público-alvo",
		copyValue:
			"[Patrocínio Alinhado] Empresa: | Produto/Serviço: | Como ajuda profissionais no Brasil:",
		copyButtonLabel: "Copiar roteiro de consulta",
		note: "Independência editorial absoluta: ferramentas abertas nunca recebem bloqueios pagos nem telemetria comercial.",
	},
};
