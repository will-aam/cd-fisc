'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { ProdutoFiscal } from '@/types/produto-fiscal';
import { ProductForm } from '@/components/product-form';
import { Package, Plus, Search, Calculator } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { initializeSampleData } from '@/lib/sample-data';

export default function Home() {
  const router = useRouter();
  const [products, setProducts] = useState<ProdutoFiscal[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProdutoFiscal | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Load products from localStorage on mount
  useEffect(() => {
    initializeSampleData();
    
    const stored = localStorage.getItem('produtos_fiscais');
    if (stored) {
      try {
        setProducts(JSON.parse(stored));
      } catch (error) {
        console.error('Error loading products from localStorage:', error);
      }
    }
  }, []);

  // Save products to localStorage whenever they change
  useEffect(() => {
    if (products.length > 0 || localStorage.getItem('produtos_fiscais')) {
      localStorage.setItem('produtos_fiscais', JSON.stringify(products));
    }
  }, [products]);

  const handleSaveProduct = (product: ProdutoFiscal) => {
    if (editingProduct) {
      setProducts(prev => prev.map(p => p.id === product.id ? product : p));
      setEditingProduct(null);
    } else {
      setProducts(prev => [...prev, product]);
    }
    setShowForm(false);
  };

  const handleEditProduct = (product: ProdutoFiscal) => {
    setEditingProduct(product);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteProduct = (id: string) => {
    if (confirm('Tem certeza que deseja excluir este produto?')) {
      setProducts(prev => prev.filter(p => p.id !== id));
    }
  };

  const handleCancelForm = () => {
    setShowForm(false);
    setEditingProduct(null);
  };

  const filteredProducts = products.filter(p => 
    p.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.codigoBarras.includes(searchTerm) ||
    p.ncm.includes(searchTerm)
  );

  const tipoItemLabels: Record<string, string> = {
    mercadoria_revenda: 'Mercadoria para Revenda',
    materia_prima: 'Matéria Prima',
    embalagem: 'Embalagem',
    uso_consumo_essencial: 'Uso e Consumo Essencial',
    uso_consumo_suplementar: 'Uso e Consumo Suplementar',
    outros: 'Outros',
  };

  if (showForm) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <header className="bg-white border-b border-slate-200 shadow-sm">
          <div className="container mx-auto px-4 py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-500 rounded-lg">
                  <Package className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-slate-900">
                    {editingProduct ? 'Editar Item' : 'Cadastro de Item'}
                  </h1>
                  <p className="text-sm text-slate-600">
                    Preencha as informações do produto
                  </p>
                </div>
              </div>
              <Button variant="outline" onClick={handleCancelForm}>
                Voltar
              </Button>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8">
          <ProductForm
            product={editingProduct}
            onSave={handleSaveProduct}
            onCancel={handleCancelForm}
          />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <header className="bg-white border-b border-slate-200 shadow-sm">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500 rounded-lg">
                <Package className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">
                  Cadastro de Produtos Fiscais
                </h1>
                <p className="text-sm text-slate-600">
                  Gerencie seus produtos com informações fiscais completas
                </p>
              </div>
            </div>
            <Button onClick={() => setShowForm(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Cadastro de Item
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Card className="p-6">
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
              <Input
                placeholder="Buscar por nome, código de barras ou NCM..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="text-center py-12">
              <Package className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <p className="text-lg text-slate-500 mb-2">
                {searchTerm ? 'Nenhum produto encontrado' : 'Nenhum produto cadastrado'}
              </p>
              <p className="text-sm text-slate-400 mb-4">
                {searchTerm ? 'Tente buscar por outro termo' : 'Clique em "Cadastro de Item" para adicionar seu primeiro produto'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredProducts.map((product) => (
                <Card key={product.id} className="p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start gap-4">
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg text-slate-900">{product.nome}</h3>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-2 mt-3 text-sm text-slate-600">
                        <div>
                          <span className="font-medium">Código de Barras:</span> {product.codigoBarras}
                        </div>
                        <div>
                          <span className="font-medium">NCM:</span> {product.ncm}
                        </div>
                        {product.grupo && (
                          <div>
                            <span className="font-medium">Grupo:</span> {product.grupo}
                          </div>
                        )}
                        {product.marca && (
                          <div>
                            <span className="font-medium">Marca:</span> {product.marca}
                          </div>
                        )}
                        <div>
                          <span className="font-medium">Tipo:</span> {tipoItemLabels[product.tipoItem]}
                        </div>
                        <div>
                          <span className="font-medium">Un. Medida:</span> {product.unidadeMedidaComercial}
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 mt-3">
                        {product.icmsGeraCredito && (
                          <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            Crédito ICMS
                          </span>
                        )}
                        {product.pisCofinsGeraCredito && (
                          <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            Crédito PIS/COFINS
                          </span>
                        )}
                        {product.ipiGeraCredito && (
                          <span className="px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                            Crédito IPI
                          </span>
                        )}
                        {product.icmsST && (
                          <span className="px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                            ICMS ST
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => handleEditProduct(product)}>
                        Editar
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => router.push(`/produtos/${product.id}/custo`)}
                        title="Custo"
                      >
                        <Calculator className="w-4 h-4" />
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleDeleteProduct(product.id)}>
                        Excluir
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </Card>
      </main>
    </div>
  );
}
