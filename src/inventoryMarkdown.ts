export type ProductState = 'Novo' | 'Usado' | 'Semiunovo' | 'Manutencao';
export type ProductLocation = 'BRASIL' | 'CHINA';
export type Marketplace = 'DIRETO' | 'OLX' | 'MERCADO_LIVRE' | 'SHOPEE';

export interface InventoryItem {
  id: string;
  nome: string;
  modelo: string;
  estado: ProductState;
  localidade: ProductLocation;
  marketplace: Marketplace;
  vendido: boolean;
  valorCompra: number;
  valorEstimadoManutencao: number;
  valorVenda: number;
  loteId?: string;
  loteCustoTotal?: number;
  loteQuantidade?: number;
}

export interface InventorySummary {
  totalCompra: number;
  totalManutencao: number;
  totalTaxasMarketplace: number;
  totalVenda: number;
  totalLucro: number;
}

export const LOCATION_LABELS: Record<ProductLocation, string> = {
  BRASIL: 'Brasil',
  CHINA: 'China',
};

export const MARKETPLACE_LABELS: Record<Marketplace, string> = {
  DIRETO: 'Direto',
  OLX: 'OLX',
  MERCADO_LIVRE: 'Mercado Livre',
  SHOPEE: 'Shopee',
};

export const PRODUCT_STATES: ProductState[] = [ 'Novo', 'Usado', 'Semiunovo', 'Manutencao' ];
export const PRODUCT_LOCATIONS: ProductLocation[] = [ 'BRASIL', 'CHINA' ];
export const MARKETPLACES: Marketplace[] = [ 'DIRETO', 'OLX', 'MERCADO_LIVRE', 'SHOPEE' ];
export const OLX_FIXED_FEE = 27.9;
export const OLX_FIXED_FEE_THRESHOLD = 80;
export const MERCADO_LIVRE_CLASSICO_RATE = 0.11;
export const SHOPEE_STANDARD_RATE = 0.14;
export const SHOPEE_FIXED_FEE = 4;

export const MARKETPLACE_FEE_RATES: Record<Marketplace, number> = {
  DIRETO: 0,
  OLX: 0,
  MERCADO_LIVRE: MERCADO_LIVRE_CLASSICO_RATE,
  SHOPEE: SHOPEE_STANDARD_RATE,
};

export const DEFAULT_ITEMS: InventoryItem[] = [
  {
    id: 'mouse-1',
    nome: 'Mouse Gamer',
    modelo: 'Razer DeathAdder',
    estado: 'Usado',
    localidade: 'CHINA',
    marketplace: 'OLX',
    vendido: false,
    valorCompra: 12,
    valorEstimadoManutencao: 35,
    valorVenda: 150,
  },
  {
    id: 'mouse-2',
    nome: 'Mouse Gamer',
    modelo: 'Razer Abyssus Elite D.Va',
    estado: 'Usado',
    localidade: 'CHINA',
    marketplace: 'OLX',
    vendido: false,
    valorCompra: 24,
    valorEstimadoManutencao: 30,
    valorVenda: 220,
  },
  {
    id: 'mouse-3',
    nome: 'Mouse Gamer',
    modelo: 'Razer DeathAdder Mini',
    estado: 'Usado',
    localidade: 'CHINA',
    marketplace: 'OLX',
    vendido: false,
    valorCompra: 32,
    valorEstimadoManutencao: 30,
    valorVenda: 170,
  },
  {
    id: 'mouse-4',
    nome: 'Mouse Gamer',
    modelo: 'Razer DeathAdder',
    estado: 'Usado',
    localidade: 'CHINA',
    marketplace: 'OLX',
    vendido: false,
    valorCompra: 30,
    valorEstimadoManutencao: 35,
    valorVenda: 140,
  },
  {
    id: 'mouse-5',
    nome: 'Mouse Gamer',
    modelo: 'Lote generico refurb',
    estado: 'Usado',
    localidade: 'CHINA',
    marketplace: 'SHOPEE',
    vendido: false,
    valorCompra: 12,
    valorEstimadoManutencao: 35,
    valorVenda: 150,
  },
  {
    id: 'ram-1',
    nome: 'Memoria RAM',
    modelo: 'ADATA 8GB DDR4 2666MHz',
    estado: 'Usado',
    localidade: 'BRASIL',
    marketplace: 'OLX',
    vendido: true,
    valorCompra: 80,
    valorEstimadoManutencao: 0,
    valorVenda: 150,
  },
  {
    id: 'ram-2',
    nome: 'Memoria RAM',
    modelo: 'Kit 16GB (2x8GB DDR4)',
    estado: 'Usado',
    localidade: 'BRASIL',
    marketplace: 'OLX',
    vendido: true,
    valorCompra: 400,
    valorEstimadoManutencao: 0,
    valorVenda: 800,
  },
  {
    id: 'ssd-1',
    nome: 'SSD',
    modelo: 'Kingston 240GB SATA',
    estado: 'Usado',
    localidade: 'BRASIL',
    marketplace: 'OLX',
    vendido: true,
    valorCompra: 80,
    valorEstimadoManutencao: 0,
    valorVenda: 180,
  },
  {
    id: 'ssd-2',
    nome: 'SSD',
    modelo: 'Xray Disk 512GB',
    estado: 'Semiunovo',
    localidade: 'BRASIL',
    marketplace: 'OLX',
    vendido: false,
    valorCompra: 180,
    valorEstimadoManutencao: 0,
    valorVenda: 350,
  },
  {
    id: 'ram-3',
    nome: 'Memoria RAM',
    modelo: 'ADATA 8GB DDR4 2666MHz',
    estado: 'Novo',
    localidade: 'BRASIL',
    marketplace: 'OLX',
    vendido: false,
    valorCompra: 80,
    valorEstimadoManutencao: 0,
    valorVenda: 350,
  },
  {
    id: 'ram-4',
    nome: 'Memoria RAM',
    modelo: 'Smart 8GB DDR4 2666MHz',
    estado: 'Usado',
    localidade: 'BRASIL',
    marketplace: 'OLX',
    vendido: false,
    valorCompra: 70,
    valorEstimadoManutencao: 0,
    valorVenda: 350,
  },
  {
    id: 'ssd-3',
    nome: 'SSD',
    modelo: 'ADATA SU650 240GB',
    estado: 'Novo',
    localidade: 'BRASIL',
    marketplace: 'OLX',
    vendido: false,
    valorCompra: 120,
    valorEstimadoManutencao: 0,
    valorVenda: 250,
  },
  {
    id: 'ssd-4',
    nome: 'SSD',
    modelo: 'HP M.2 256GB',
    estado: 'Novo',
    localidade: 'BRASIL',
    marketplace: 'OLX',
    vendido: false,
    valorCompra: 150,
    valorEstimadoManutencao: 0,
    valorVenda: 370,
  }
];

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

function calculateMercadoLivreFixedFee(valorVenda: number): number {
  if (valorVenda <= 0) return 0;
  if (valorVenda < 12.5) return roundMoney(valorVenda / 2);
  if (valorVenda < 29) return 6.25;
  if (valorVenda < 50) return 6.5;
  if (valorVenda < 79) return 6.75;
  return 0;
}

export function hasLotAllocation(item: InventoryItem): boolean {
  return Boolean(
    item.loteId?.trim()
    && item.loteCustoTotal
    && item.loteCustoTotal > 0
    && item.loteQuantidade
    && item.loteQuantidade > 0
  );
}

export function calculateAllocatedPurchaseCost(item: InventoryItem): number {
  if (hasLotAllocation(item)) {
    return roundMoney((item.loteCustoTotal || 0) / (item.loteQuantidade || 1));
  }

  return roundMoney(item.valorCompra);
}

export function calculateMarketplaceFee(item: InventoryItem): number {
  if (item.marketplace === 'OLX') {
    return item.valorVenda > OLX_FIXED_FEE_THRESHOLD ? OLX_FIXED_FEE : 0;
  }

  if (item.marketplace === 'MERCADO_LIVRE') {
    return roundMoney((item.valorVenda * MERCADO_LIVRE_CLASSICO_RATE) + calculateMercadoLivreFixedFee(item.valorVenda));
  }

  if (item.marketplace === 'SHOPEE') {
    return roundMoney((item.valorVenda * SHOPEE_STANDARD_RATE) + SHOPEE_FIXED_FEE);
  }

  return item.valorVenda * MARKETPLACE_FEE_RATES[ item.marketplace ];
}

export function getMarketplaceFeeLabel(item: InventoryItem): string {
  if (item.marketplace === 'OLX') {
    return item.valorVenda > OLX_FIXED_FEE_THRESHOLD
      ? `R$ ${ OLX_FIXED_FEE.toFixed(2) } fixo`
      : `Sem taxa ate R$ ${ OLX_FIXED_FEE_THRESHOLD.toFixed(2) }`;
  }

  if (item.marketplace === 'DIRETO') {
    return 'Sem taxa';
  }

  if (item.marketplace === 'MERCADO_LIVRE') {
    const fixedFee = calculateMercadoLivreFixedFee(item.valorVenda);
    return fixedFee > 0
      ? `${ (MERCADO_LIVRE_CLASSICO_RATE * 100).toFixed(0) }% + R$ ${ fixedFee.toFixed(2) }`
      : `${ (MERCADO_LIVRE_CLASSICO_RATE * 100).toFixed(0) }%`;
  }

  if (item.marketplace === 'SHOPEE') {
    return `${ (SHOPEE_STANDARD_RATE * 100).toFixed(0) }% + R$ ${ SHOPEE_FIXED_FEE.toFixed(2) }`;
  }

  return `${ (MARKETPLACE_FEE_RATES[ item.marketplace ] * 100).toFixed(0) }%`;
}

export function calculateProfit(item: InventoryItem): number {
  return item.valorVenda - calculateAllocatedPurchaseCost(item) - item.valorEstimadoManutencao - calculateMarketplaceFee(item);
}

export function calculateSummary(items: InventoryItem[]): InventorySummary {
  return items.reduce<InventorySummary>((acc, item) => {
    acc.totalCompra += calculateAllocatedPurchaseCost(item);
    acc.totalManutencao += item.valorEstimadoManutencao;
    acc.totalTaxasMarketplace += calculateMarketplaceFee(item);
    acc.totalVenda += item.valorVenda;
    acc.totalLucro += calculateProfit(item);
    return acc;
  }, {
    totalCompra: 0,
    totalManutencao: 0,
    totalTaxasMarketplace: 0,
    totalVenda: 0,
    totalLucro: 0,
  });
}

export function serializeInventoryToMarkdown(items: InventoryItem[]): string {
  const header = [
    '# OldLabs Inventory',
    '',
    '| id | nome | modelo | estado | localidade | marketplace | vendido | loteId | loteCustoTotal | loteQuantidade | taxaMarketplace | valorCompra | valorEstimadoManutencao | valorVenda | valorTaxaMarketplace | valorLucro |',
    '| --- | --- | --- | --- | --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
  ];

  const rows = items.map((item) => {
    return `| ${ item.id } | ${ sanitizeCell(item.nome) } | ${ sanitizeCell(item.modelo) } | ${ item.estado } | ${ item.localidade } | ${ item.marketplace } | ${ item.vendido ? 'SIM' : 'NAO' } | ${ sanitizeCell(item.loteId || '') } | ${ (item.loteCustoTotal || 0).toFixed(2) } | ${ (item.loteQuantidade || 0).toFixed(0) } | ${ getMarketplaceFeeLabel(item) } | ${ calculateAllocatedPurchaseCost(item).toFixed(2) } | ${ item.valorEstimadoManutencao.toFixed(2) } | ${ item.valorVenda.toFixed(2) } | ${ calculateMarketplaceFee(item).toFixed(2) } | ${ calculateProfit(item).toFixed(2) } |`;
  });

  return header.concat(rows).join('\n');
}

export function parseInventoryMarkdown(markdown: string): InventoryItem[] {
  return markdown
    .split('\n')
    .filter((line) => line.trim().startsWith('|'))
    .slice(2)
    .map((line) => line.split('|').map((cell) => cell.trim()))
    .filter((cells) => cells.length >= 10)
    .map((cells) => parseInventoryRow(cells))
    .filter((item) => item.id && item.nome);
}

export function createInventoryItem(partial?: Partial<InventoryItem>): InventoryItem {
  return {
    id: partial?.id || `${ Date.now() }-${ Math.round(Math.random() * 1000) }`,
    nome: partial?.nome || '',
    modelo: partial?.modelo || '',
    estado: partial?.estado || 'Usado',
    localidade: partial?.localidade || 'BRASIL',
    marketplace: partial?.marketplace || 'DIRETO',
    vendido: partial?.vendido || false,
    valorCompra: partial?.valorCompra || 0,
    valorEstimadoManutencao: partial?.valorEstimadoManutencao || 0,
    valorVenda: partial?.valorVenda || 0,
    loteId: partial?.loteId?.trim() || undefined,
    loteCustoTotal: partial?.loteCustoTotal || 0,
    loteQuantidade: partial?.loteQuantidade || 0,
  };
}

function parseMoney(value: string): number {
  const normalized = value.replace(',', '.');
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : 0;
}

function sanitizeCell(value: string): string {
  return value.replace(/\|/g, '/').trim();
}

function normalizeState(value: string): ProductState {
  if (value === 'Vendido') return 'Usado';
  return PRODUCT_STATES.includes(value as ProductState) ? value as ProductState : 'Usado';
}

function normalizeLocation(value: string): ProductLocation {
  if (value === 'EM_ESTOQUE') return 'BRASIL';
  return PRODUCT_LOCATIONS.includes(value as ProductLocation) ? value as ProductLocation : 'BRASIL';
}

function normalizeMarketplace(value: string): Marketplace {
  return MARKETPLACES.includes(value as Marketplace) ? value as Marketplace : 'DIRETO';
}

function parseSold(value: string): boolean {
  const normalized = value.trim().toUpperCase();
  return normalized === 'SIM' || normalized === 'TRUE' || normalized === '1' || normalized === 'X';
}

function parseInventoryRow(cells: string[]): InventoryItem {
  if (cells.length >= 17) {
    return {
      id: cells[ 1 ],
      nome: cells[ 2 ],
      modelo: cells[ 3 ],
      estado: normalizeState(cells[ 4 ]),
      localidade: normalizeLocation(cells[ 5 ]),
      marketplace: normalizeMarketplace(cells[ 6 ]),
      vendido: parseSold(cells[ 7 ]) || cells[ 4 ] === 'Vendido',
      loteId: cells[ 8 ] || undefined,
      loteCustoTotal: parseMoney(cells[ 9 ]),
      loteQuantidade: parseMoney(cells[ 10 ]),
      valorCompra: parseMoney(cells[ 12 ]),
      valorEstimadoManutencao: parseMoney(cells[ 13 ]),
      valorVenda: parseMoney(cells[ 14 ]),
    };
  }

  if (cells.length >= 14) {
    return {
      id: cells[ 1 ],
      nome: cells[ 2 ],
      modelo: cells[ 3 ],
      estado: normalizeState(cells[ 4 ]),
      localidade: normalizeLocation(cells[ 5 ]),
      marketplace: normalizeMarketplace(cells[ 6 ]),
      vendido: parseSold(cells[ 7 ]) || cells[ 4 ] === 'Vendido',
      valorCompra: parseMoney(cells[ 9 ]),
      valorEstimadoManutencao: parseMoney(cells[ 10 ]),
      valorVenda: parseMoney(cells[ 11 ]),
    };
  }

  if (cells.length >= 13) {
    return {
      id: cells[ 1 ],
      nome: cells[ 2 ],
      modelo: cells[ 3 ],
      estado: normalizeState(cells[ 4 ]),
      localidade: normalizeLocation(cells[ 5 ]),
      marketplace: normalizeMarketplace(cells[ 6 ]),
      vendido: cells[ 4 ] === 'Vendido',
      valorCompra: parseMoney(cells[ 8 ]),
      valorEstimadoManutencao: parseMoney(cells[ 9 ]),
      valorVenda: parseMoney(cells[ 10 ]),
    };
  }

  return {
    id: cells[ 1 ],
    nome: cells[ 2 ],
    modelo: cells[ 3 ],
    estado: normalizeState(cells[ 4 ]),
    localidade: normalizeLocation(cells[ 5 ]),
    marketplace: 'DIRETO',
    vendido: false,
    valorCompra: parseMoney(cells[ 6 ]),
    valorEstimadoManutencao: parseMoney(cells[ 7 ]),
    valorVenda: parseMoney(cells[ 8 ]),
  };
}
