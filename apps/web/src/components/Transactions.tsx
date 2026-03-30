import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Mic,
  Image as ImageIcon,
  Loader,
  TrendingUp,
  TrendingDown,
  Plus,
  X,
  Banknote,
  CreditCard,
  Building2,
  Calendar,
  Tag,
  ExternalLink,
  Info,
  AlertTriangle
} from 'lucide-react';

interface TransactionsProps {
  transactions: any[];
  onAddTransaction: (data: any) => void;
  onParseReceipt: (image: string) => Promise<any>;
  onParseVoice: () => void;
  onGetReceiptUrl: (fileId: string) => Promise<{ url: string; thumbnail?: string }>;
  loading: boolean;
}

const Transactions = ({ 
  transactions, 
  onAddTransaction, 
  onParseReceipt, 
  onParseVoice,
  onGetReceiptUrl,
  loading 
}: TransactionsProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isNewCategory, setIsNewCategory] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<any>(null);
  const [receiptDetails, setReceiptDetails] = useState<{ url: string; thumbnail?: string } | null>(null);
  const [loadingReceipt, setLoadingReceipt] = useState(false);
  
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    total: 0,
    category: '',
    type: 'expense' as 'income' | 'expense',
    paymentMethod: 'Cash',
    description: '',
    items: [] as any[]
  });

  const paymentMethods = [
    { id: 'Cash', icon: Banknote },
    { id: 'Credit Card', icon: CreditCard },
    { id: 'Debit Card', icon: CreditCard },
    { id: 'Bank Transfer', icon: Building2 },
  ];

  const existingCategories = Array.from(new Set(transactions.map(t => t.category))).sort();

  const filteredTransactions = transactions.filter(t => {
    const matchesSearch = t.category.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         (t.description?.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesFilter = filterType === 'all' || t.type === filterType;
    return matchesSearch && matchesFilter;
  });

  useEffect(() => {
    const fileId = selectedTransaction?.driveFileId;
    if (fileId) {
      setLoadingReceipt(true);
      onGetReceiptUrl(fileId)
        .then(details => {
          setReceiptDetails(details);
          setLoadingReceipt(false);
        })
        .catch(err => {
          console.error('Failed to load receipt preview:', err);
          setLoadingReceipt(false);
        });
    } else {
      setReceiptDetails(null);
    }
  }, [selectedTransaction]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = (reader.result as string).split(',')[1];
      try {
        const parsed = await onParseReceipt(base64);
        onAddTransaction(parsed);
      } catch (err) {
        console.error('Receipt parsing failed:', err);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddTransaction(formData);
    setIsModalOpen(false);
    setIsNewCategory(false);
    setFormData({
      date: new Date().toISOString().split('T')[0],
      total: 0,
      category: '',
      type: 'expense',
      paymentMethod: 'Cash',
      description: '',
      items: []
    });
  };

  const handleViewReceipt = () => {
    if (selectedTransaction?.total !== selectedTransaction?.rawTotal) {
      alert(`Mismatch detected: Calculated Total ($${selectedTransaction?.total}) differs from Receipt Total ($${selectedTransaction?.rawTotal}). Please verify item details.`);
    }
    if (receiptDetails?.url) {
      window.open(receiptDetails.url, '_blank');
    }
  };

  return (
    <div className="space-y-6">
      {/* Actions Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            <Plus size={18} /> Add Manual
          </button>
          <button
            onClick={onParseVoice}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition"
          >
            <Mic size={18} /> Voice
          </button>
          <label className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg cursor-pointer hover:bg-blue-100 transition">
            <ImageIcon size={18} /> Receipt
            <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
          </label>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search transactions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-full md:w-64"
            />
          </div>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            <option value="all">All</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
        </div>
      </div>

      {loading && (
        <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[60] flex items-center justify-center">
          <div className="bg-white p-8 rounded-2xl shadow-xl flex flex-col items-center">
            <Loader className="animate-spin text-blue-600 mb-4" size={48} />
            <h3 className="text-xl font-bold">Processing</h3>
            <p className="text-gray-500 text-center">AI is analyzing your transaction details...</p>
          </div>
        </div>
      )}

      {/* Manual Entry Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
              <h3 className="text-lg font-bold">New Transaction</h3>
              <button onClick={() => { setIsModalOpen(false); setIsNewCategory(false); }}><X size={20} className="text-gray-400" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                  <div className="flex p-1 bg-gray-100 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, type: 'expense' })}
                      className={`flex-1 py-1.5 text-sm font-medium rounded-md transition ${formData.type === 'expense' ? 'bg-white text-rose-600 shadow' : 'text-gray-500'}`}
                    >
                      Expense
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, type: 'income' })}
                      className={`flex-1 py-1.5 text-sm font-medium rounded-md transition ${formData.type === 'income' ? 'bg-white text-emerald-600 shadow' : 'text-gray-500'}`}
                    >
                      Income
                    </button>
                  </div>
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formData.total}
                    onChange={(e) => setFormData({ ...formData, total: Number(e.target.value) })}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="0.00"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  {isNewCategory ? (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        required
                        autoFocus
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        className="flex-1 px-4 py-2 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Type new category..."
                      />
                      <button 
                        type="button" 
                        onClick={() => { setIsNewCategory(false); setFormData({ ...formData, category: existingCategories[0] || '' }); }}
                        className="px-3 py-2 text-sm bg-gray-100 rounded-lg hover:bg-gray-200"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <select
                        required
                        value={formData.category}
                        onChange={(e) => {
                          if (e.target.value === 'NEW_CATEGORY') {
                            setIsNewCategory(true);
                            setFormData({ ...formData, category: '' });
                          } else {
                            setFormData({ ...formData, category: e.target.value });
                          }
                        }}
                        className="flex-1 px-4 py-2 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                      >
                        <option value="" disabled>Select Category</option>
                        {existingCategories.map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                        <option value="NEW_CATEGORY">+ Add New Category</option>
                      </select>
                    </div>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Payment Method</label>
                  <div className="grid grid-cols-2 gap-2">
                    {paymentMethods.map((method) => (
                      <button
                        key={method.id}
                        type="button"
                        onClick={() => setFormData({ ...formData, paymentMethod: method.id })}
                        className={`flex items-center gap-3 px-4 py-2 border rounded-lg transition-all ${
                          formData.paymentMethod === method.id
                            ? 'border-blue-500 bg-blue-50 text-blue-600 shadow-sm'
                            : 'border-gray-200 hover:bg-gray-50 text-gray-600'
                        }`}
                      >
                        <method.icon size={18} />
                        <span className="text-sm font-medium">{method.id}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 h-20"
                    placeholder="Optional details..."
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition mt-4"
              >
                Create Transaction
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Transaction Detail Modal */}
      {selectedTransaction && (
        <div className="fixed inset-0 bg-black/50 z-[110] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <Info size={20} className="text-blue-600" /> Transaction Details
              </h3>
              <button onClick={() => setSelectedTransaction(null)}><X size={20} className="text-gray-400 hover:text-gray-600" /></button>
            </div>
            
            <div className="p-6 space-y-6 max-h-[85vh] overflow-y-auto text-gray-900">
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-2">
                    <p className={`text-3xl font-black ${selectedTransaction.type === 'income' ? 'text-emerald-600' : 'text-gray-900'}`}>
                      {selectedTransaction.type === 'income' ? '+' : '-'}${selectedTransaction.total.toFixed(2)}
                    </p>
                    {selectedTransaction.rawTotal && selectedTransaction.total !== selectedTransaction.rawTotal && (
                      <div className="p-1 bg-amber-100 text-amber-600 rounded-full" title="Total mismatch with receipt">
                        <AlertTriangle size={16} />
                      </div>
                    )}
                  </div>
                  <p className="text-gray-500 font-medium">{selectedTransaction.description || 'No description'}</p>
                </div>
                <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${selectedTransaction.type === 'income' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                  {selectedTransaction.type}
                </div>
              </div>

              {/* Receipt Preview */}
              {selectedTransaction.driveFileId && (
                <div className="w-full h-48 bg-gray-100 rounded-xl overflow-hidden border border-gray-200 relative flex items-center justify-center">
                  {loadingReceipt ? (
                    <Loader className="animate-spin text-blue-600" />
                  ) : receiptDetails?.thumbnail ? (
                    <img 
                      src={receiptDetails.thumbnail.replace('=s220', '=s1000')} 
                      alt="Receipt Preview" 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-center p-4">
                      <ImageIcon size={32} className="mx-auto text-gray-400 mb-2" />
                      <p className="text-xs text-gray-500">Preview not available</p>
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-2 gap-6 pt-4 border-t border-gray-50">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><Calendar size={18} /></div>
                  <div>
                    <p className="text-xs text-gray-400 uppercase font-bold text-[10px]">Date</p>
                    <p className="text-sm font-semibold">{new Date(selectedTransaction.date).toLocaleDateString(undefined, { dateStyle: 'long' })}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-50 text-purple-600 rounded-lg"><Tag size={18} /></div>
                  <div>
                    <p className="text-xs text-gray-400 uppercase font-bold text-[10px]">Category</p>
                    <p className="text-sm font-semibold">{selectedTransaction.category}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-orange-50 text-orange-600 rounded-lg"><CreditCard size={18} /></div>
                  <div>
                    <p className="text-xs text-gray-400 uppercase font-bold text-[10px]">Method</p>
                    <p className="text-sm font-semibold">{selectedTransaction.paymentMethod}</p>
                  </div>
                </div>
              </div>

              {selectedTransaction.items && selectedTransaction.items.length > 0 && (
                <div className="space-y-3 pt-4 border-t border-gray-50">
                  <p className="text-xs text-gray-400 uppercase font-bold text-[10px]">Item Breakdown</p>
                  <div className="bg-gray-50 rounded-xl p-4 space-y-2 max-h-40 overflow-y-auto border border-gray-100">
                    {selectedTransaction.items.map((item: any, i: number) => (
                      <div key={i} className="flex justify-between text-sm">
                        <span className="text-gray-600">{item.name} <span className="text-gray-400 text-[10px]">x{item.quantity}</span></span>
                        <span className="font-bold text-gray-900">${(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                  
                  {/* Financial Summary */}
                  <div className="space-y-1 px-2 pt-2 border-t border-gray-100">
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>Subtotal</span>
                      <span>${(selectedTransaction.subtotal || 0).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-xs text-emerald-600 font-medium">
                      <span>GST / Tax</span>
                      <span>+${(selectedTransaction.gst || 0).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm font-bold pt-1">
                      <span>Total Calculated</span>
                      <span>${selectedTransaction.total.toFixed(2)}</span>
                    </div>
                    {selectedTransaction.rawTotal && selectedTransaction.total !== selectedTransaction.rawTotal && (
                      <div className="flex justify-between text-[10px] text-amber-600 italic">
                        <span>Original Receipt Total</span>
                        <span>${selectedTransaction.rawTotal.toFixed(2)}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-gray-100">
                {selectedTransaction.driveFileId ? (
                  <button
                    onClick={handleViewReceipt}
                    disabled={!receiptDetails?.url}
                    className="w-full flex items-center justify-center gap-2 py-3 bg-blue-50 text-blue-600 rounded-xl font-bold hover:bg-blue-100 transition disabled:opacity-50"
                  >
                    <ImageIcon size={18} /> View Receipt Document <ExternalLink size={14} />
                  </button>
                ) : (
                  <div className="flex items-center justify-center gap-2 py-3 bg-gray-50 text-gray-400 rounded-xl font-medium border border-dashed border-gray-200">
                    <Info size={18} /> Manually Created (No Document)
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Transactions List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Category</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Description</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Method</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredTransactions.map((t) => (
                <tr 
                  key={t.id} 
                  onClick={() => setSelectedTransaction(t)}
                  className="hover:bg-blue-50/50 transition-colors cursor-pointer group"
                >
                  <td className="px-6 py-4 text-sm text-gray-600 group-hover:text-blue-600 transition-colors">
                    {new Date(t.date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 flex items-center gap-2">
                    <div className={`p-1.5 rounded-full ${t.type === 'income' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                      {t.type === 'income' ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                    </div>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                      {t.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900 font-medium">
                    {t.description || '-'}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {t.paymentMethod}
                  </td>
                  <td className={`px-6 py-4 text-sm font-bold text-right ${t.type === 'income' ? 'text-emerald-600' : 'text-gray-900'}`}>
                    {t.type === 'income' ? '+' : '-'}${t.total.toFixed(2)}
                  </td>
                </tr>
              ))}
              {filteredTransactions.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                    No transactions found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Transactions;
