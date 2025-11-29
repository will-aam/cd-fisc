'use client';

import { useState, useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ProdutoFiscal } from '@/types/produto-fiscal';
import { Pencil, Trash2, Search, Package, DollarSign } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface ProductListProps {
  products: ProdutoFiscal[];
  onEdit: (product: ProdutoFiscal) => void;
  onDelete: (id: string) => void;
}

export function ProductList({ products, onEdit, onDelete }: ProductListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const router = useRouter();

  const filteredProducts = useMemo(() => {
    if (!searchTerm) return products;

    const term = searchTerm.toLowerCase();
    return products.filter(
      (p) =>
        p.nome.toLowerCase().includes(term) ||
        p.codigoBarras.toLowerCase().includes(term) ||
        p.ncm.toLowerCase().includes(term) ||
        p.categoria?.toLowerCase().includes(term)
    );
  }, [products, searchTerm]);

  const tipoItemLabels: Record<string, string> = {
    revenda: 'Revenda',
    insumo: 'Insumo',
    uso_consumo: 'Uso e Consumo',
    ativo: 'Ativo',
    brinde: 'Brinde',
  };

  return (
    <div className="space-y-6">
      <Card className="p-4">
        <h2 className="text-xl font-bold text-slate-900 mb-4">Produtos Cadastrados</h2>

        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            placeholder="Buscar por nome, código de barras ou NCM..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Product Count */}
        <p className="text-sm text-slate-600 mb-4">
          {filteredProducts.length} {filteredProducts.length === 1 ? 'produto' : 'produtos'} {searchTerm && 'encontrado(s)'}
        </p>

        {/* Products List */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-12">
            <Package className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500">
              {searchTerm ? 'Nenhum produto encontrado' : 'Nenhum produto cadastrado ainda'}
            </p>
          </div>
        ) : (
          <div className="space-y-3 max-h-[600px] overflow-y-auto">
            {filteredProducts.map((product) => (
              <Card key={product.id} className="p-4 hover:shadow-md transition-shadow">
                <div className="flex gap-4">
                  {/* Product Image */}
                  {product.imagemUrl && (
                    <div className="flex-shrink-0">
                      <img
                        src={product.imagemUrl || "/placeholder.svg"}
                        alt={product.nome}
                        className="w-16 h-16 object-cover rounded"
                      />
                    </div>
                  )}

                  {/* Product Info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-slate-900 truncate">{product.nome}</h3>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1 mt-2 text-sm text-slate-600">
                      <div>
                        <span className="font-medium">EAN:</span> {product.codigoBarras}
                      </div>
                      <div>
                        <span className="font-medium">NCM:</span> {product.ncm}
                      </div>
                      {product.categoria && (
                        <div>
                          <span className="font-medium">Categoria:</span> {product.categoria}
                        </div>
                      )}
                      <div>
                        <span className="font-medium">Tipo:</span> {tipoItemLabels[product.tipoItem]}
                      </div>
                      <div>
                        <span className="font-medium">ICMS:</span> {product.icmsAliquota}%
                      </div>
                      <div>
                        <span className="font-medium">PIS:</span> {product.pisAliquota}% | <span className="font-medium">COFINS:</span> {product.cofinsAliquota}%
                      </div>
                    </div>

                    {/* Badges for credits */}
                    <div className="flex flex-wrap gap-2 mt-2">
                      {product.icmsGeraCredito && (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          Crédito ICMS
                        </span>
                      )}
                      {product.pisCofinsGeraCredito && (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          Crédito PIS/COFINS
                        </span>
                      )}
                      {product.ipiGeraCredito && (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                          Crédito IPI
                        </span>
                      )}
                      {product.icmsST && (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                          ICMS ST
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onEdit(product)}
                      title="Editar produto"
                    >
                      <Pencil className="w-4 h-4 mr-2" />
                      Editar
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => router.push(`/produtos/${product.id}/custo`)}
                      title="Custo e últimas compras"
                    >
                      Custo
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onDelete(product.id)}
                      title="Excluir produto"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Excluir
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
