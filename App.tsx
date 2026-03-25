import { StatusBar } from 'expo-status-bar';
import * as FileSystem from 'expo-file-system';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import {
  calculateAllocatedPurchaseCost,
  calculateProfit,
  calculateMarketplaceFee,
  calculateSummary,
  createInventoryItem,
  DEFAULT_ITEMS,
  getMarketplaceFeeLabel,
  InventoryItem,
  LOCATION_LABELS,
  MARKETPLACES,
  MARKETPLACE_LABELS,
  Marketplace,
  PRODUCT_LOCATIONS,
  PRODUCT_STATES,
  ProductLocation,
  ProductState,
  serializeInventoryToMarkdown,
  parseInventoryMarkdown,
} from './src/inventoryMarkdown';

const STORAGE_BASE_PATH = FileSystem.documentDirectory || '';
const STORAGE_FILE = `${ STORAGE_BASE_PATH }oldlabs-inventory.md`;
const STORAGE_KEY = 'oldlabs-inventory-markdown';

interface FormState {
  nome: string;
  modelo: string;
  estado: ProductState;
  localidade: ProductLocation;
  marketplace: Marketplace;
  vendido: boolean;
  valorCompra: string;
  valorEstimadoManutencao: string;
  valorVenda: string;
  loteId: string;
  loteCustoTotal: string;
  loteQuantidade: string;
}

type InventoryTab = 'ESTOQUE' | 'PUBLICACOES' | 'VENDIDOS';

function getInitialFormForTab(tab: InventoryTab): FormState {
  if (tab === 'PUBLICACOES') {
    return {
      nome: '',
      modelo: '',
      estado: 'Usado',
      localidade: 'BRASIL',
      marketplace: 'OLX',
      vendido: false,
      valorCompra: '',
      valorEstimadoManutencao: '',
      valorVenda: '',
      loteId: '',
      loteCustoTotal: '',
      loteQuantidade: '',
    };
  }

  if (tab === 'VENDIDOS') {
    return {
      nome: '',
      modelo: '',
      estado: 'Usado',
      localidade: 'BRASIL',
      marketplace: 'OLX',
      vendido: true,
      valorCompra: '',
      valorEstimadoManutencao: '',
      valorVenda: '',
      loteId: '',
      loteCustoTotal: '',
      loteQuantidade: '',
    };
  }

  return {
    nome: '',
    modelo: '',
    estado: 'Usado',
    localidade: 'BRASIL',
    marketplace: 'DIRETO',
    vendido: false,
    valorCompra: '',
    valorEstimadoManutencao: '',
    valorVenda: '',
    loteId: '',
    loteCustoTotal: '',
    loteQuantidade: '',
  };
}

function getInitialForms(): Record<InventoryTab, FormState> {
  return {
    ESTOQUE: getInitialFormForTab('ESTOQUE'),
    PUBLICACOES: getInitialFormForTab('PUBLICACOES'),
    VENDIDOS: getInitialFormForTab('VENDIDOS'),
  };
}

export default function App() {
  const [ items, setItems ] = useState<InventoryItem[]>([]);
  const [ forms, setForms ] = useState<Record<InventoryTab, FormState>>(getInitialForms);
  const [ editingItemId, setEditingItemId ] = useState<string | null>(null);
  const [ editingTab, setEditingTab ] = useState<InventoryTab | null>(null);
  const [ isReady, setIsReady ] = useState(false);
  const [ feedback, setFeedback ] = useState('Carregando inventario local...');
  const [ activeTab, setActiveTab ] = useState<InventoryTab>('ESTOQUE');

  useEffect(() => {
    let isMounted = true;

    async function bootstrap() {
      try {
        const markdown = await readInventoryMarkdown();

        if (markdown === null) {
          const seedMarkdown = serializeInventoryToMarkdown(DEFAULT_ITEMS);
          await writeInventoryMarkdown(seedMarkdown);
          if (isMounted) setItems(DEFAULT_ITEMS);
        } else {
          const parsedItems = parseInventoryMarkdown(markdown);
          if (isMounted) setItems(parsedItems);
        }

        if (isMounted) {
          setFeedback('Inventario local sincronizado em Markdown.');
          setIsReady(true);
        }
      } catch (error) {
        if (isMounted) {
          setItems(DEFAULT_ITEMS);
          setFeedback('Falha ao ler o Markdown local. O app abriu com dados iniciais.');
          setIsReady(true);
        }
      }
    }

    bootstrap();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!isReady) return;

    const markdown = serializeInventoryToMarkdown(items);
    writeInventoryMarkdown(markdown).catch(() => {
      setFeedback('Nao foi possivel atualizar o Markdown local.');
    });
  }, [ items, isReady ]);

  const activeForm = forms[ activeTab ];
  const draftItem = useMemo(() => {
    return buildItemFromForm(applyTabDefaultsToForm(activeForm, activeTab), editingItemId || undefined);
  }, [ activeForm, activeTab, editingItemId ]);
  const lucroAtual = useMemo(() => {
    return calculateProfit(draftItem);
  }, [ draftItem ]);
  const taxaMarketplaceAtual = useMemo(() => {
    return calculateMarketplaceFee(draftItem);
  }, [ draftItem ]);
  const custoCompraAtual = useMemo(() => {
    return calculateAllocatedPurchaseCost(draftItem);
  }, [ draftItem ]);
  const soldCount = useMemo(() => items.filter((item) => item.vendido).length, [ items ]);
  const availableCount = items.length - soldCount;
  const activeTabConfig = INVENTORY_TABS.find((tab) => tab.id === activeTab) || INVENTORY_TABS[ 0 ];
  const filteredItems = useMemo(() => {
    return items.filter((item) => activeTabConfig.filter(item));
  }, [ items, activeTabConfig ]);
  const filteredSummary = useMemo(() => calculateSummary(filteredItems), [ filteredItems ]);
  const filteredLocationSummary = useMemo(() => {
    return filteredItems.reduce((acc, item) => {
      acc[ item.localidade ] += 1;
      return acc;
    }, {
      BRASIL: 0,
      CHINA: 0,
    });
  }, [ filteredItems ]);

  function updateForm<Key extends keyof FormState>(key: Key, value: FormState[Key]) {
    setForms((current) => ({
      ...current,
      [ activeTab ]: { ...current[ activeTab ], [ key ]: value },
    }));
  }

  function resetFormState(tab: InventoryTab = activeTab) {
    setForms((current) => ({
      ...current,
      [ tab ]: getInitialFormForTab(tab),
    }));
    setEditingItemId(null);
    setEditingTab(null);
  }

  function handleSubmitItem() {
    if (!activeForm.nome.trim() || !activeForm.modelo.trim()) {
      setFeedback('Preencha nome e modelo antes de adicionar.');
      return;
    }

    const hasPartialLotData = Boolean(
      activeForm.loteId.trim()
      || activeForm.loteCustoTotal.trim()
      || activeForm.loteQuantidade.trim()
    );

    if (hasPartialLotData) {
      const loteCustoTotal = parseCurrencyInput(activeForm.loteCustoTotal);
      const loteQuantidade = parseIntegerInput(activeForm.loteQuantidade);

      if (!activeForm.loteId.trim() || loteCustoTotal <= 0 || loteQuantidade <= 0) {
        setFeedback('Preencha lote, custo total e quantidade para usar o rateio automatico.');
        return;
      }
    }

    const nextItem = draftItem;

    if (editingItemId) {
      setItems((current) => current.map((currentItem) => {
        return currentItem.id === editingItemId ? nextItem : currentItem;
      }));
      setFeedback(`Item "${ nextItem.nome }" atualizado no inventario local.`);
    } else {
      setItems((current) => [ nextItem, ...current ]);
      setFeedback(`Item "${ nextItem.nome }" salvo no inventario local.`);
    }

    resetFormState(activeTab);
    setActiveTab(getTabForItem(nextItem));
  }

  function handleEditItem(item: InventoryItem) {
    const itemTab = getTabForItem(item);

    setEditingItemId(item.id);
    setEditingTab(itemTab);
    setForms((current) => ({
      ...current,
      [ itemTab ]: {
      nome: item.nome,
      modelo: item.modelo,
      estado: item.estado,
      localidade: item.localidade,
      marketplace: item.marketplace,
      vendido: item.vendido,
      valorCompra: numberToInput(item.valorCompra),
      valorEstimadoManutencao: numberToInput(item.valorEstimadoManutencao),
      valorVenda: numberToInput(item.valorVenda),
      loteId: item.loteId || '',
      loteCustoTotal: numberToInput(item.loteCustoTotal || 0),
      loteQuantidade: integerToInput(item.loteQuantidade || 0),
      },
    }));
    setActiveTab(itemTab);
    setFeedback(`Editando "${ item.nome }".`);
  }

  function handleRemoveItem(item: InventoryItem) {
    const confirmRemoval = () => {
      setItems((current) => current.filter((currentItem) => currentItem.id !== item.id));
      if (editingItemId === item.id) resetFormState(editingTab || getTabForItem(item));
      setFeedback(`Item "${ item.nome }" removido.`);
    };

    if (Platform.OS === 'web') {
      const hasConfirmed = globalThis.confirm?.(`Deseja remover "${ item.nome }" do inventario?`);

      if (hasConfirmed) confirmRemoval();
      return;
    }

    Alert.alert(
      'Remover item',
      `Deseja remover "${ item.nome }" do inventario?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: confirmRemoval,
        },
      ]
    );
  }

  function handleDuplicateItem(item: InventoryItem) {
    const duplicatedItem = createInventoryItem({
      nome: item.nome,
      modelo: item.modelo,
      estado: item.estado,
      localidade: item.localidade,
      marketplace: item.marketplace,
      vendido: item.vendido,
      valorCompra: item.valorCompra,
      valorEstimadoManutencao: item.valorEstimadoManutencao,
      valorVenda: item.valorVenda,
      loteId: item.loteId,
      loteCustoTotal: item.loteCustoTotal,
      loteQuantidade: item.loteQuantidade,
    });

    setItems((current) => [ duplicatedItem, ...current ]);
    setActiveTab(getTabForItem(duplicatedItem));
    setFeedback(`Item "${ item.nome }" replicado no inventario local.`);
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <Text style={styles.eyebrow}>OldLabs App</Text>
          <Text style={styles.title}>Inventario de venda sem backend</Text>
          <Text style={styles.subtitle}>
            Cadastre produtos, acompanhe custo, manutencao, venda e lucro com persistencia local em Markdown.
          </Text>
          <Text style={styles.feedback}>{feedback}</Text>
        </View>

        <View style={styles.topSection}>
          <View style={styles.tabsContainer}>
            {INVENTORY_TABS.map((tab) => {
              const isActive = tab.id === activeTab;
              return (
                <Pressable
                  key={tab.id}
                  style={[ styles.tabButton, isActive ? styles.tabButtonActive : null ]}
                  onPress={() => setActiveTab(tab.id)}>
                  <Text style={[ styles.tabLabel, isActive ? styles.tabLabelActive : null ]}>{tab.label}</Text>
                  <Text style={[ styles.tabDescription, isActive ? styles.tabDescriptionActive : null ]}>{tab.description}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.tabSection}>
          <View style={styles.summaryRow}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.summaryRowContent}>
              <SummaryCard label="Itens na aba" value={`${ filteredItems.length }`} />
              <SummaryCard label="Compra total" value={formatCurrency(filteredSummary.totalCompra)} />
              <SummaryCard label="Venda total" value={formatCurrency(filteredSummary.totalVenda)} />
              <SummaryCard label="Taxas marketplace" value={formatCurrency(filteredSummary.totalTaxasMarketplace)} />
              <SummaryCard label="Manutencao total" value={formatCurrency(filteredSummary.totalManutencao)} />
              <SummaryCard
                label="Lucro total"
                value={formatCurrency(filteredSummary.totalLucro)}
                accent={filteredSummary.totalLucro >= 0 ? 'positive' : 'negative'}
              />
              <SummaryCard label="Itens no Brasil" value={`${ filteredLocationSummary.BRASIL }`} />
              <SummaryCard label="Itens na China" value={`${ filteredLocationSummary.CHINA }`} />
              <SummaryCard label="Ativos gerais" value={`${ availableCount }`} />
              <SummaryCard label="Vendidos gerais" value={`${ soldCount }`} />
            </ScrollView>
          </View>

          <View style={styles.bottomSection}>
            <View style={styles.tableColumn}>
              <View style={styles.panel}>
                <View style={styles.panelHeader}>
                  <View>
                    <Text style={styles.panelTitle}>{activeTabConfig.label}</Text>
                    <Text style={styles.panelDescription}>{activeTabConfig.description}</Text>
                  </View>
                  <Text style={styles.panelMeta}>{filteredItems.length} item(ns)</Text>
                </View>

                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View>
                    <View style={[ styles.tableRow, styles.tableHeader ]}>
                      {TABLE_HEADERS.map((header) => (
                        <Text key={header} style={[ styles.tableCell, styles.tableHeaderCell ]}>{header}</Text>
                      ))}
                    </View>

                    <FlatList
                      data={filteredItems}
                      keyExtractor={(item) => item.id}
                      scrollEnabled={false}
	                      renderItem={({ item }) => (
	                        <View style={styles.tableRow}>
                          <Text style={styles.tableCell}>{item.id}</Text>
	                          <Text style={styles.tableCell}>{item.nome}</Text>
	                          <Text style={styles.tableCell}>{item.modelo}</Text>
	                          <Text style={styles.tableCell}>{item.estado}</Text>
	                          <Text style={styles.tableCell}>{LOCATION_LABELS[ item.localidade ]}</Text>
	                          <Text style={styles.tableCell}>{MARKETPLACE_LABELS[ item.marketplace ]}</Text>
                          <Text style={styles.tableCell}>{item.loteId || '-'}</Text>
	                          <Text style={styles.tableCell}>{item.vendido ? 'Sim' : 'Nao'}</Text>
	                          <Text style={styles.tableCell}>{item.loteCustoTotal ? formatCurrency(item.loteCustoTotal) : '-'}</Text>
	                          <Text style={styles.tableCell}>{item.loteQuantidade || '-'}</Text>
	                          <Text style={styles.tableCell}>{getMarketplaceFeeLabel(item)}</Text>
	                          <Text style={styles.tableCell}>{formatCurrency(calculateAllocatedPurchaseCost(item))}</Text>
	                          <Text style={styles.tableCell}>{formatCurrency(item.valorEstimadoManutencao)}</Text>
                          <Text style={styles.tableCell}>{formatCurrency(item.valorVenda)}</Text>
                          <Text style={styles.tableCell}>{formatCurrency(calculateMarketplaceFee(item))}</Text>
	                          <View style={styles.rowActions}>
	                            <Pressable style={styles.editButton} onPress={() => handleEditItem(item)}>
	                              <Text style={styles.editButtonText}>Editar</Text>
	                            </Pressable>
	                            <Pressable style={styles.duplicateButton} onPress={() => handleDuplicateItem(item)}>
	                              <Text style={styles.duplicateButtonText}>Replicar</Text>
	                            </Pressable>
	                            <Pressable style={styles.removeButton} onPress={() => handleRemoveItem(item)}>
	                              <Text style={styles.removeButtonText}>Remover</Text>
	                            </Pressable>
	                          </View>
                          <Text style={[ styles.tableCell, calculateProfit(item) < 0 ? styles.negativeText : styles.positiveText ]}>
                            {formatCurrency(calculateProfit(item))}
                          </Text>
                        </View>
                      )}
                      ListEmptyComponent={
                        <View style={styles.emptyState}>
                          <Text style={styles.emptyStateTitle}>Sem itens nesta aba</Text>
                          <Text style={styles.emptyStateText}>{activeTabConfig.emptyMessage}</Text>
                        </View>
                      }
                    />
                  </View>
                </ScrollView>
              </View>
            </View>

            <View style={styles.formAsideColumn}>
              <View style={styles.panel}>
                <View style={styles.panelHeader}>
                  <Text style={styles.panelTitle}>{editingItemId ? 'Editar item' : 'Novo item'}</Text>
                  <Text style={styles.panelMeta}>arquivo local</Text>
                </View>
                <Text style={styles.formContext}>
                  {editingItemId ? `Editando na aba ${ activeTabConfig.label }` : `Novo item em ${ activeTabConfig.label }`}
                </Text>

                <View style={styles.formGridCompact}>
                  <View style={styles.fieldRow}>
                    <Field style={styles.fieldHalf} label="Nome">
                      <TextInput
                        value={activeForm.nome}
                        onChangeText={(value) => updateForm('nome', value)}
                        placeholder="Ex.: MacBook Pro"
                        style={styles.input}
                        placeholderTextColor="#7A8B88"
                      />
                    </Field>

                    <Field style={styles.fieldHalf} label="Modelo">
                      <TextInput
                        value={activeForm.modelo}
                        onChangeText={(value) => updateForm('modelo', value)}
                        placeholder="Ex.: M1 8GB"
                        style={styles.input}
                        placeholderTextColor="#7A8B88"
                      />
                    </Field>
                  </View>

                  <View style={styles.fieldRow}>
                    <Field style={styles.fieldHalf} label="Estado">
                      <SegmentedSelector<ProductState>
                        options={PRODUCT_STATES}
                        selected={activeForm.estado}
                        onChange={(value) => updateForm('estado', value)}
                        labelMap={(value) => value}
                      />
                    </Field>

                    <Field style={styles.fieldHalf} label="Localidade">
                      <SegmentedSelector<ProductLocation>
                        options={PRODUCT_LOCATIONS}
                        selected={activeForm.localidade}
                        onChange={(value) => updateForm('localidade', value)}
                        labelMap={(value) => LOCATION_LABELS[ value ]}
                      />
                    </Field>
                  </View>

                  <View style={styles.fieldRow}>
                    <Field style={styles.field} label="Marketplace">
                      <SegmentedSelector<Marketplace>
                        options={MARKETPLACES}
                        selected={activeForm.marketplace}
                        onChange={(value) => updateForm('marketplace', value)}
                        labelMap={(value) => MARKETPLACE_LABELS[ value ]}
                      />
                    </Field>
                  </View>

                  <View style={styles.fieldRow}>
                    <Field style={styles.field} label="Vendido">
                      <Pressable
                        style={[ styles.checkboxRow, activeForm.vendido ? styles.checkboxRowActive : null ]}
                        onPress={() => updateForm('vendido', !activeForm.vendido)}>
                        <View style={[ styles.checkboxBox, activeForm.vendido ? styles.checkboxBoxActive : null ]}>
                          {activeForm.vendido ? <Text style={styles.checkboxTick}>✓</Text> : null}
                        </View>
                        <Text style={styles.checkboxLabel}>
                          {activeForm.vendido ? 'Item marcado como vendido' : 'Item ainda nao vendido'}
                        </Text>
                      </Pressable>
                    </Field>
                  </View>

                  <View style={styles.fieldRow}>
                    <Field style={styles.fieldHalf} label="Lote">
                      <TextInput
                        value={activeForm.loteId}
                        onChangeText={(value) => updateForm('loteId', value)}
                        placeholder="Ex.: lote-ti-marco"
                        style={styles.input}
                        placeholderTextColor="#7A8B88"
                      />
                    </Field>

                    <Field style={styles.fieldHalf} label="Qtd. no lote">
                      <TextInput
                        value={activeForm.loteQuantidade}
                        onChangeText={(value) => updateForm('loteQuantidade', value)}
                        keyboardType="number-pad"
                        placeholder="0"
                        style={styles.input}
                        placeholderTextColor="#7A8B88"
                      />
                    </Field>
                  </View>

                  <View style={styles.fieldRow}>
                    <Field style={styles.fieldHalf} label="Custo total do lote">
                      <TextInput
                        value={activeForm.loteCustoTotal}
                        onChangeText={(value) => updateForm('loteCustoTotal', value)}
                        keyboardType="decimal-pad"
                        placeholder="0,00"
                        style={styles.input}
                        placeholderTextColor="#7A8B88"
                      />
                    </Field>

                    <Field style={styles.fieldHalf} label="Compra efetiva">
                      <View style={styles.readonlyBox}>
                        <Text style={styles.readonlyText}>{formatCurrency(custoCompraAtual)}</Text>
                        <Text style={styles.readonlyHint}>
                          {activeForm.loteId.trim() ? 'Rateio automatico do lote' : 'Usando compra manual'}
                        </Text>
                      </View>
                    </Field>
                  </View>

                  <View style={styles.fieldRow}>
                    <Field style={styles.fieldHalf} label="Valor de compra">
                      <TextInput
                        value={activeForm.valorCompra}
                        onChangeText={(value) => updateForm('valorCompra', value)}
                        keyboardType="decimal-pad"
                        placeholder="0,00"
                        style={styles.input}
                        placeholderTextColor="#7A8B88"
                      />
                    </Field>

                    <Field style={styles.fieldHalf} label="Valor manutencao">
                      <TextInput
                        value={activeForm.valorEstimadoManutencao}
                        onChangeText={(value) => updateForm('valorEstimadoManutencao', value)}
                        keyboardType="decimal-pad"
                        placeholder="0,00"
                        style={styles.input}
                        placeholderTextColor="#7A8B88"
                      />
                    </Field>
                  </View>

                  <View style={styles.fieldRow}>
                    <Field style={styles.fieldHalf} label="Valor de venda">
                      <TextInput
                        value={activeForm.valorVenda}
                        onChangeText={(value) => updateForm('valorVenda', value)}
                        keyboardType="decimal-pad"
                        placeholder="0,00"
                        style={styles.input}
                        placeholderTextColor="#7A8B88"
                      />
                    </Field>

                    <Field
                      style={styles.fieldHalf}
                      label={`Taxa ${ MARKETPLACE_LABELS[ activeForm.marketplace ] }`}>
                      <View style={styles.readonlyBox}>
                        <Text style={styles.readonlyText}>{formatCurrency(taxaMarketplaceAtual)}</Text>
                        <Text style={styles.readonlyHint}>
                          {getMarketplaceFeeLabel(draftItem)}
                        </Text>
                      </View>
                    </Field>
                  </View>

                  <View style={styles.fieldRow}>
                    <Field style={styles.fieldHalf} label="Lucro liquido">
                      <View style={styles.readonlyBox}>
                        <Text style={[ styles.readonlyText, lucroAtual < 0 ? styles.negativeText : styles.positiveText ]}>
                          {formatCurrency(lucroAtual)}
                        </Text>
                      </View>
                    </Field>
                  </View>
                </View>

                <View style={styles.formActions}>
                  <Pressable style={styles.primaryButton} onPress={handleSubmitItem}>
                    <Text style={styles.primaryButtonText}>
                      {editingItemId ? 'Salvar alteracoes' : 'Adicionar'}
                    </Text>
                  </Pressable>

                  {editingItemId ? (
                    <Pressable style={styles.secondaryButton} onPress={() => resetFormState()}>
                      <Text style={styles.secondaryButtonText}>Cancelar</Text>
                    </Pressable>
                  ) : null}
                </View>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

async function readInventoryMarkdown(): Promise<string | null> {
  if (Platform.OS === 'web') {
    return globalThis.localStorage?.getItem(STORAGE_KEY) ?? null;
  }

  if (!STORAGE_BASE_PATH) {
    throw new Error('Missing local document directory');
  }

  const info = await FileSystem.getInfoAsync(STORAGE_FILE);
  if (!info.exists) return null;

  return FileSystem.readAsStringAsync(STORAGE_FILE);
}

async function writeInventoryMarkdown(markdown: string): Promise<void> {
  if (Platform.OS === 'web') {
    globalThis.localStorage?.setItem(STORAGE_KEY, markdown);
    return;
  }

  if (!STORAGE_BASE_PATH) {
    throw new Error('Missing local document directory');
  }

  await FileSystem.writeAsStringAsync(STORAGE_FILE, markdown);
}

function SummaryCard({
  label,
  value,
  accent = 'neutral',
}: {
  label: string;
  value: string;
  accent?: 'neutral' | 'positive' | 'negative';
}) {
  return (
    <View style={styles.summaryCard}>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text
        style={[
          styles.summaryValue,
          accent === 'positive' ? styles.positiveText : null,
          accent === 'negative' ? styles.negativeText : null,
        ]}>
        {value}
      </Text>
    </View>
  );
}

function Field({
  label,
  children,
  style,
}: {
  label: string;
  children: React.ReactNode;
  style?: object;
}) {
  return (
    <View style={[ styles.field, style ]}>
      <Text style={styles.fieldLabel}>{label}</Text>
      {children}
    </View>
  );
}

function SegmentedSelector<T extends string>({
  options,
  selected,
  onChange,
  labelMap,
}: {
  options: readonly T[];
  selected: T;
  onChange: (value: T) => void;
  labelMap: (value: T) => string;
}) {
  return (
    <View style={styles.segmentedContainer}>
      {options.map((option) => {
        const isActive = option === selected;
        return (
          <Pressable
            key={option}
            style={[ styles.segment, isActive ? styles.segmentActive : null ]}
            onPress={() => onChange(option)}>
            <Text style={[ styles.segmentText, isActive ? styles.segmentTextActive : null ]}>
              {labelMap(option)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function parseCurrencyInput(value: string): number {
  if (!value.trim()) return 0;
  const normalized = value.replace(/\./g, '').replace(',', '.');
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : 0;
}

function numberToInput(value: number): string {
  if (!value) return '';
  return value.toFixed(2).replace('.', ',');
}

function integerToInput(value: number): string {
  if (!value) return '';
  return `${ Math.round(value) }`;
}

function parseIntegerInput(value: string): number {
  if (!value.trim()) return 0;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : 0;
}

function buildItemFromForm(form: FormState, id?: string): InventoryItem {
  const loteId = form.loteId.trim();
  const loteCustoTotal = parseCurrencyInput(form.loteCustoTotal);
  const loteQuantidade = parseIntegerInput(form.loteQuantidade);

  return createInventoryItem({
    id,
    nome: form.nome.trim(),
    modelo: form.modelo.trim(),
    estado: form.estado,
    localidade: form.localidade,
    marketplace: form.marketplace,
    vendido: form.vendido,
    valorCompra: parseCurrencyInput(form.valorCompra),
    valorEstimadoManutencao: parseCurrencyInput(form.valorEstimadoManutencao),
    valorVenda: parseCurrencyInput(form.valorVenda),
    loteId: loteId || undefined,
    loteCustoTotal: loteId ? loteCustoTotal : 0,
    loteQuantidade: loteId ? loteQuantidade : 0,
  });
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

function applyTabDefaultsToForm(form: FormState, tab: InventoryTab): FormState {
  if (tab === 'ESTOQUE') {
    return {
      ...form,
      vendido: false,
    };
  }

  if (tab === 'VENDIDOS') {
    return {
      ...form,
      vendido: true,
      marketplace: form.marketplace === 'DIRETO' ? 'OLX' : form.marketplace,
    };
  }

  return {
    ...form,
    vendido: false,
    marketplace: form.marketplace === 'DIRETO' ? 'OLX' : form.marketplace,
  };
}

function getTabForItem(item: InventoryItem): InventoryTab {
  if (item.vendido) return 'VENDIDOS';
  if (item.marketplace !== 'DIRETO') return 'PUBLICACOES';
  return 'ESTOQUE';
}

const INVENTORY_TABS: {
  id: InventoryTab;
  label: string;
  description: string;
  emptyMessage: string;
  filter: (item: InventoryItem) => boolean;
}[] = [
  {
    id: 'ESTOQUE',
    label: 'Estoque',
    description: 'Itens ativos e ainda nao vendidos.',
    emptyMessage: 'Cadastre itens novos ou ajuste o filtro desta aba depois.',
    filter: (item) => !item.vendido && item.marketplace === 'DIRETO',
  },
  {
    id: 'PUBLICACOES',
    label: 'Publicacoes',
    description: 'Itens anunciados em canais de venda e ainda ativos.',
    emptyMessage: 'Marque marketplaces nos itens para eles entrarem aqui.',
    filter: (item) => !item.vendido && item.marketplace !== 'DIRETO',
  },
  {
    id: 'VENDIDOS',
    label: 'Vendidos',
    description: 'Historico de itens ja finalizados.',
    emptyMessage: 'Quando um item for concluido, marque como vendido.',
    filter: (item) => item.vendido,
  },
];

const TABLE_HEADERS = [
  'ID',
  'Nome',
  'Modelo',
  'Estado',
  'Localidade',
  'Marketplace',
  'Lote',
  'Vendido',
  'Lote R$',
  'Lote Qtd',
  'Taxa',
  'Compra',
  'Manutencao',
  'Venda',
  'Taxa R$',
  'Acao',
  'Lucro',
];

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F3F8F7',
  },
  content: {
    padding: 20,
    gap: 18,
  },
  hero: {
    backgroundColor: '#0E2E2A',
    borderRadius: 24,
    padding: 20,
    gap: 8,
  },
  eyebrow: {
    color: '#8ED2C9',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '800',
  },
  subtitle: {
    color: '#D5E7E4',
    fontSize: 15,
    lineHeight: 22,
  },
  feedback: {
    color: '#9EE7DB',
    fontSize: 13,
    marginTop: 4,
  },
  summaryGrid: {
    gap: 10,
  },
  topSection: {
    gap: 14,
  },
  tabsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  tabButton: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 180,
    minWidth: 160,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#D9E8E4',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 4,
  },
  tabButtonActive: {
    backgroundColor: '#0E2E2A',
    borderColor: '#0E2E2A',
  },
  tabLabel: {
    color: '#113934',
    fontSize: 15,
    fontWeight: '800',
  },
  tabLabelActive: {
    color: '#FFFFFF',
  },
  tabDescription: {
    color: '#5B7C76',
    fontSize: 12,
  },
  tabDescriptionActive: {
    color: '#9EE7DB',
  },
  tabSection: {
    gap: 18,
  },
  summaryRow: {
    width: '100%',
  },
  summaryRowContent: {
    gap: 12,
    paddingRight: 4,
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#D9E8E4',
    width: 170,
  },
  summaryLabel: {
    color: '#4D6661',
    fontSize: 12,
    marginBottom: 4,
  },
  summaryValue: {
    color: '#0E2E2A',
    fontSize: 18,
    fontWeight: '800',
  },
  panel: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 18,
    gap: 16,
    borderWidth: 1,
    borderColor: '#D9E8E4',
  },
  panelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  panelTitle: {
    color: '#113934',
    fontSize: 18,
    fontWeight: '800',
  },
  panelMeta: {
    color: '#5B7C76',
    fontSize: 13,
    fontWeight: '600',
  },
  bottomSection: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    gap: 18,
  },
  tableColumn: {
    flexGrow: 1.6,
    flexShrink: 1,
    flexBasis: 620,
    minWidth: 320,
  },
  formAsideColumn: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 360,
    minWidth: 280,
  },
  panelDescription: {
    color: '#5B7C76',
    fontSize: 13,
    marginTop: 2,
  },
  formContext: {
    color: '#5B7C76',
    fontSize: 13,
    marginTop: -6,
  },
  formGrid: {
    gap: 12,
  },
  formGridCompact: {
    gap: 12,
  },
  fieldRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  field: {
    gap: 8,
  },
  fieldHalf: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 150,
    minWidth: 120,
  },
  fieldLabel: {
    color: '#224640',
    fontSize: 13,
    fontWeight: '700',
  },
  input: {
    backgroundColor: '#F7FBFA',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#CFE1DC',
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: '#183B35',
    fontSize: 14,
  },
  readonlyBox: {
    backgroundColor: '#EEF7F4',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#CFE1DC',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  readonlyText: {
    fontSize: 16,
    fontWeight: '800',
  },
  readonlyHint: {
    color: '#5B7C76',
    fontSize: 12,
    marginTop: 4,
  },
  segmentedContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  segment: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#BCD3CD',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
  },
  segmentActive: {
    backgroundColor: '#075F57',
    borderColor: '#075F57',
  },
  segmentText: {
    color: '#36534E',
    fontSize: 13,
    fontWeight: '700',
  },
  segmentTextActive: {
    color: '#FFFFFF',
  },
  checkboxRow: {
    minHeight: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#D6E2DF',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  checkboxRowActive: {
    borderColor: '#0E2E2A',
    backgroundColor: '#EEF7F5',
  },
  checkboxBox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#9CB3AE',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  checkboxBoxActive: {
    borderColor: '#0E2E2A',
    backgroundColor: '#0E2E2A',
  },
  checkboxTick: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  checkboxLabel: {
    flex: 1,
    color: '#163632',
    fontSize: 14,
    fontWeight: '600',
  },
  primaryButton: {
    backgroundColor: '#075F57',
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    flex: 1,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  formActions: {
    gap: 10,
  },
  secondaryButton: {
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#BCD3CD',
    backgroundColor: '#F7FBFA',
  },
  secondaryButtonText: {
    color: '#234A43',
    fontSize: 15,
    fontWeight: '800',
  },
  tableHeader: {
    backgroundColor: '#EAF4F2',
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E1EEEA',
  },
  tableCell: {
    width: 130,
    paddingHorizontal: 12,
    paddingVertical: 14,
    color: '#173C36',
    fontSize: 13,
  },
  tableHeaderCell: {
    fontWeight: '800',
    color: '#234A43',
  },
  removeButton: {
    backgroundColor: '#FFF1F0',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  removeButtonText: {
    color: '#B13A34',
    fontWeight: '700',
  },
  duplicateButton: {
    backgroundColor: '#F2F4FF',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  duplicateButtonText: {
    color: '#4057B2',
    fontWeight: '700',
  },
  editButton: {
    backgroundColor: '#EEF7F4',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  editButtonText: {
    color: '#075F57',
    fontWeight: '700',
  },
  rowActions: {
    width: 270,
    paddingHorizontal: 12,
    paddingVertical: 12,
    flexDirection: 'row',
    gap: 8,
  },
  emptyState: {
    paddingVertical: 24,
    paddingHorizontal: 12,
    gap: 4,
  },
  emptyStateTitle: {
    color: '#183B35',
    fontSize: 16,
    fontWeight: '800',
  },
  emptyStateText: {
    color: '#5B7C76',
    fontSize: 14,
  },
  positiveText: {
    color: '#075F57',
  },
  negativeText: {
    color: '#B13A34',
  },
});
