'use client';

import { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ProdutoFiscal, HistoricoCompra, PrecificacaoProduto } from '@/types/produto-fiscal';
import { ArrowLeft, Calculator } from 'lucide-react';

type SectionType = 'historico' | 'custoMedio' | 'precificacao';

export default function CustoPage() {
  const params = useParams();
  const router = useRouter();
  const productId = params.id as string;

  const [product, setProduct] = useState<ProdutoFiscal | null>(null);
  const [historico, setHistorico] = useState<HistoricoCompra[]>([]);
  const [precificacao, setPrecificacao] = useState<PrecificacaoProduto | null>(null);
  const [activeSection, setActiveSection] = useState<SectionType>('historico');

  // Pricing form state
  const [baseCusto, setBaseCusto] = useState<'custo_medio' | 'custo_ultima_compra'>('custo_medio');
  const [margemLucro, setMargemLucro] = useState(0);

  useEffect(() => {
    // Load product
    const storedProducts = localStorage.getItem('produtos_fiscais');
    if (storedProducts) {
      const products: ProdutoFiscal[] = JSON.parse(storedProducts);
      const found = products.find(p => p.id === productId);
      setProduct(found || null);
    }

    // Load purchase history
    const storedHistory = localStorage.getItem('historico_compras');
    if (storedHistory) {
      const allHistory: HistoricoCompra[] = JSON.parse(storedHistory);
      const productHistory = allHistory.filter(h => h.produtoId === productId);
      setHistorico(productHistory);
    }

    // Load pricing
    const storedPricing = localStorage.getItem('precificacao_produtos');
    if (storedPricing) {
      const allPricing: PrecificacaoProduto[] = JSON.parse(storedPricing);
      const productPricing = allPricing.find(p => p.produtoId === productId);
      setPrecificacao(productPricing || null);
      if (productPricing) {
        setBaseCusto(productPricing.baseCusto);
        setMargemLucro(productPricing.margemLucroPercentual);
      }
    }
  }, [productId]);

  // Calculate average cost
  const custoMedioUnd = useMemo(() => {
    if (historico.length === 0) return 0;
    const totalCusto = historico.reduce((sum, h) => sum + (h.custoLiquidoUnd * h.quantidadeConvertidaUnd), 0);
    const totalQuantidade = historico.reduce((sum, h) => sum + h.quantidadeConvertidaUnd, 0);
    return totalQuantidade > 0 ? totalCusto / totalQuantidade : 0;
  }, [historico]);

  // Get last purchase
  const ultimaCompra = useMemo(() => {
    if (historico.length === 0) return null;
    return [...historico].sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime())[0];
  }, [historico]);

  // Calculate base cost
  const custoBase = useMemo(() => {
    if (baseCusto === 'custo_medio') {
      return custoMedioUnd;
    } else {
      return ultimaCompra?.custoLiquidoUnd || 0;
    }
  }, [baseCusto, custoMedioUnd, ultimaCompra]);

  // Calculate suggested price
  const precoVendaSugerido = useMemo(() => {
    if (custoBase === 0 || margemLucro === 0) return 0;
    return custoBase / (1 - margemLucro / 100);
  }, [custoBase, margemLucro]);

  const handleAplicarPreco = () => {
    const novaPrecificacao: PrecificacaoProduto = {
      produtoId,
      baseCusto,
      custoBase,
      margemLucroPercentual: margemLucro,
      precoVendaUnitario: precoVendaSugerido,
      atualizadoEm: new Date().toISOString(),
    };

    // Save pricing
    const storedPricing = localStorage.getItem('precificacao_produtos');
    const allPricing: PrecificacaoProduto[] = storedPricing ? JSON.parse(storedPricing) : [];
    const index = allPricing.findIndex(p => p.produtoId === productId);
    
    if (index >= 0) {
      allPricing[index] = novaPrecificacao;
    } else {
      allPricing.push(novaPrecificacao);
    }
    
    localStorage.setItem('precificacao_produtos', JSON.stringify(allPricing));
    setPrecificacao(novaPrecificacao);

    alert('Preço aplicado com sucesso!');
  };

  if (!product) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <Card className="p-6">
          <p className="text-slate-600">Produto não encontrado</p>
          <Button onClick={() => router.push('/')} className="mt-4">
            Voltar
          </Button>
        </Card>
      </div>
    );
  }

  const sections = [
    { id: 'historico' as SectionType, label: 'Histórico de Compras' },
    { id: 'custoMedio' as SectionType, label: 'Custo Médio' },
    { id: 'precificacao' as SectionType, label: 'Precificação' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <header className="bg-white border-b border-slate-200 shadow-sm">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-4">
            <Button variant="outline" size="sm" onClick={() => router.push('/')}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar
            </Button>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-slate-900">{product.nome}</h1>
              <div className="flex gap-4 text-sm text-slate-600 mt-1">
                <span>NCM: {product.ncm}</span>
                <span>EAN: {product.codigoBarras}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Card className="p-6">
          {/* Section Tabs */}
          <div className="border-b border-slate-200 mb-6">
            <div className="flex gap-1 overflow-x-auto">
              {sections.map((section) => (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => setActiveSection(section.id)}
                  className={`px-4 py-3 font-medium text-sm whitespace-nowrap transition-colors border-b-2 ${
                    activeSection === section.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {section.label}
                </button>
              ))}
            </div>
          </div>

          {/* Histórico de Compras */}
          {activeSection === 'historico' && (
            <div>
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Histórico de Compras</h2>
              
              {historico.length === 0 ? (
                <p className="text-slate-500 text-center py-8">
                  Nenhuma compra registrada para este produto
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50 border-b">
                      <tr>
                        <th className="px-4 py-3 text-left font-medium text-slate-700">Data</th>
                        <th className="px-4 py-3 text-left font-medium text-slate-700">Fornecedor</th>
                        <th className="px-4 py-3 text-right font-medium text-slate-700">Quant Total</th>
                        <th className="px-4 py-3 text-right font-medium text-slate-700">Quant UND</th>
                        <th className="px-4 py-3 text-right font-medium text-slate-700">Valor Total NF</th>
                        <th className="px-4 py-3 text-right font-medium text-slate-700">Preço UND (bruto)</th>
                        <th className="px-4 py-3 text-right font-medium text-slate-700">Custo Líq UND</th>
                        <th className="px-4 py-3 text-right font-medium text-slate-700">Custo Médio UND</th>
                        <th className="px-4 py-3 text-right font-medium text-slate-700">Preço UND</th>
                        <th className="px-4 py-3 text-right font-medium text-slate-700">% Lucro</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {historico.map((compra) => {
                        const precoVenda = precificacao?.precoVendaUnitario || 0;
                        const lucroPercentual = precoVenda > 0 
                          ? ((precoVenda - compra.custoLiquidoUnd) / precoVenda) * 100 
                          : 0;

                        return (
                          <tr key={compra.id} className="hover:bg-slate-50">
                            <td className="px-4 py-3">{new Date(compra.data).toLocaleDateString('pt-BR')}</td>
                            <td className="px-4 py-3">{compra.nomeFornecedor}</td>
                            <td className="px-4 py-3 text-right">{compra.quantidadeTotal.toFixed(2)}</td>
                            <td className="px-4 py-3 text-right">{compra.quantidadeConvertidaUnd.toFixed(2)}</td>
                            <td className="px-4 py-3 text-right">R$ {compra.valorTotalNF.toFixed(2)}</td>
                            <td className="px-4 py-3 text-right">R$ {compra.precoBrutoUnd.toFixed(2)}</td>
                            <td className="px-4 py-3 text-right font-medium">R$ {compra.custoLiquidoUnd.toFixed(2)}</td>
                            <td className="px-4 py-3 text-right">R$ {custoMedioUnd.toFixed(2)}</td>
                            <td className="px-4 py-3 text-right font-medium text-blue-600">
                              {precoVenda > 0 ? `R$ ${precoVenda.toFixed(2)}` : '-'}
                            </td>
                            <td className="px-4 py-3 text-right font-medium text-green-600">
                              {lucroPercentual > 0 ? `${lucroPercentual.toFixed(2)}%` : '-'}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Custo Médio */}
          {activeSection === 'custoMedio' && (
            <div>
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Custo Médio</h2>
              
              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <Card className="p-4 bg-blue-50 border-blue-200">
                  <p className="text-sm text-slate-600 mb-1">Custo Médio UND Atual</p>
                  <p className="text-2xl font-bold text-blue-600">R$ {custoMedioUnd.toFixed(2)}</p>
                </Card>

                <Card className="p-4 bg-green-50 border-green-200">
                  <p className="text-sm text-slate-600 mb-1">Quantidade Total Comprada (UND)</p>
                  <p className="text-2xl font-bold text-green-600">
                    {historico.reduce((sum, h) => sum + h.quantidadeConvertidaUnd, 0).toFixed(2)}
                  </p>
                </Card>

                {ultimaCompra && (
                  <>
                    <Card className="p-4 bg-purple-50 border-purple-200">
                      <p className="text-sm text-slate-600 mb-1">Data da Última Compra</p>
                      <p className="text-lg font-semibold text-purple-600">
                        {new Date(ultimaCompra.data).toLocaleDateString('pt-BR')}
                      </p>
                    </Card>

                    <Card className="p-4 bg-orange-50 border-orange-200">
                      <p className="text-sm text-slate-600 mb-1">Custo Líq UND da Última Compra</p>
                      <p className="text-2xl font-bold text-orange-600">
                        R$ {ultimaCompra.custoLiquidoUnd.toFixed(2)}
                      </p>
                    </Card>
                  </>
                )}
              </div>

              {historico.length > 0 && (
                <div>
                  <h3 className="font-medium text-slate-900 mb-3">Últimas 5 Compras</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-slate-50 border-b">
                        <tr>
                          <th className="px-4 py-3 text-left font-medium text-slate-700">Data</th>
                          <th className="px-4 py-3 text-left font-medium text-slate-700">Fornecedor</th>
                          <th className="px-4 py-3 text-right font-medium text-slate-700">Custo Líq UND</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {[...historico]
                          .sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime())
                          .slice(0, 5)
                          .map((compra) => (
                            <tr key={compra.id} className="hover:bg-slate-50">
                              <td className="px-4 py-3">{new Date(compra.data).toLocaleDateString('pt-BR')}</td>
                              <td className="px-4 py-3">{compra.nomeFornecedor}</td>
                              <td className="px-4 py-3 text-right font-medium">
                                R$ {compra.custoLiquidoUnd.toFixed(2)}
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Precificação */}
          {activeSection === 'precificacao' && (
            <div>
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Precificação</h2>

              <div className="max-w-2xl space-y-6">
                <div>
                  <Label htmlFor="baseCusto">Base de Custo</Label>
                  <select
                    id="baseCusto"
                    value={baseCusto}
                    onChange={(e) => setBaseCusto(e.target.value as 'custo_medio' | 'custo_ultima_compra')}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm mt-2"
                  >
                    <option value="custo_medio">Custo médio (padrão)</option>
                    <option value="custo_ultima_compra">Custo líquido da última compra</option>
                  </select>
                </div>

                <Card className="p-4 bg-slate-50">
                  <Label>Custo Base (R$/UND)</Label>
                  <p className="text-2xl font-bold text-slate-900 mt-2">
                    R$ {custoBase.toFixed(2)}
                  </p>
                </Card>

                <div>
                  <Label htmlFor="margemLucro">Margem de Lucro Desejada (%)</Label>
                  <Input
                    id="margemLucro"
                    type="number"
                    step="0.01"
                    value={margemLucro}
                    onChange={(e) => setMargemLucro(parseFloat(e.target.value) || 0)}
                    placeholder="Ex: 30"
                    className="mt-2"
                  />
                </div>

                {margemLucro > 0 && (
                  <Card className="p-4 bg-blue-50 border-blue-200">
                    <Label className="text-blue-900">Preço de Venda Sugerido (R$/UND)</Label>
                    <p className="text-3xl font-bold text-blue-600 mt-2">
                      R$ {precoVendaSugerido.toFixed(2)}
                    </p>
                    <p className="text-sm text-blue-700 mt-2">
                      Margem de lucro: {margemLucro.toFixed(2)}%
                    </p>
                  </Card>
                )}

                <Button onClick={handleAplicarPreco} disabled={margemLucro === 0 || custoBase === 0} className="w-full">
                  <Calculator className="w-4 h-4 mr-2" />
                  Aplicar Preço
                </Button>

                {precificacao && (
                  <Card className="p-4 bg-green-50 border-green-200">
                    <p className="text-sm text-green-800 mb-2">Preço aplicado em:</p>
                    <p className="font-medium text-green-900">
                      {new Date(precificacao.atualizadoEm).toLocaleString('pt-BR')}
                    </p>
                  </Card>
                )}
              </div>
            </div>
          )}
        </Card>
      </main>
    </div>
  );
}
