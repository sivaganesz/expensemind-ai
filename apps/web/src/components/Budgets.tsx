import React, { useState } from 'react';
import { Plus, Target, AlertCircle, X } from 'lucide-react';

interface BudgetsProps {
  budgets: any[];
  transactions: any[];
  onUpsertBudget: (data: any) => void;
}

const Budgets = ({ budgets, transactions, onUpsertBudget }: BudgetsProps) => {
  const [isAdding, setIsAdding] = useState(false);
  const [isNewCategory, setIsNewCategory] = useState(false);
  const [newBudget, setNewBudget] = useState({ category: '', limit: 0, period: 'monthly' });

  const existingCategories = Array.from(new Set(transactions.map(t => t.category))).sort();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpsertBudget(newBudget);
    setIsAdding(false);
    setIsNewCategory(false);
    setNewBudget({ category: '', limit: 0, period: 'monthly' });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-bold text-gray-900">Category Budgets</h3>
        <button
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          <Plus size={18} /> Set Budget
        </button>
      </div>

      {isAdding && (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-sm border border-blue-100 flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            {isNewCategory ? (
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  autoFocus
                  value={newBudget.category}
                  onChange={(e) => setNewBudget({ ...newBudget, category: e.target.value })}
                  className="flex-1 px-4 py-2 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Type new category..."
                />
                <button 
                  type="button" 
                  onClick={() => { setIsNewCategory(false); setNewBudget({ ...newBudget, category: existingCategories[0] || '' }); }}
                  className="px-3 py-2 text-sm bg-gray-100 rounded-lg hover:bg-gray-200"
                >
                  <X size={16} />
                </button>
              </div>
            ) : (
              <select
                required
                value={newBudget.category}
                onChange={(e) => {
                  if (e.target.value === 'NEW_CATEGORY') {
                    setIsNewCategory(true);
                    setNewBudget({ ...newBudget, category: '' });
                  } else {
                    setNewBudget({ ...newBudget, category: e.target.value });
                  }
                }}
                className="w-full px-4 py-2 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              >
                <option value="" disabled>Select Category</option>
                {existingCategories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
                <option value="NEW_CATEGORY">+ Add New Category</option>
              </select>
            )}
          </div>
          <div className="flex-1 min-w-[150px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">Monthly Limit</label>
            <input
              type="number"
              required
              value={newBudget.limit}
              onChange={(e) => setNewBudget({ ...newBudget, limit: Number(e.target.value) })}
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="0.00"
            />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">Save</button>
            <button type="button" onClick={() => { setIsAdding(false); setIsNewCategory(false); }} className="px-6 py-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition">Cancel</button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {budgets.map((budget) => {
          const percent = Math.min((budget.spent / budget.limit) * 100, 100);
          const isOver = budget.spent > budget.limit;

          return (
            <div key={budget.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                    <Target size={20} />
                  </div>
                  <h4 className="font-bold text-gray-900">{budget.category}</h4>
                </div>
                {isOver && <AlertCircle className="text-rose-500" size={20} />}
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Spent: ${budget.spent.toFixed(2)}</span>
                  <span className="text-gray-900 font-medium">Limit: ${budget.limit.toFixed(2)}</span>
                </div>
                
                <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-500 ${isOver ? 'bg-rose-500' : 'bg-blue-500'}`}
                    style={{ width: `${percent}%` }}
                  />
                </div>

                <p className={`text-xs text-right font-medium ${isOver ? 'text-rose-600' : 'text-gray-500'}`}>
                  {isOver ? `${(percent - 100).toFixed(0)}% Over Budget` : `${(100 - percent).toFixed(0)}% Remaining`}
                </p>
              </div>
            </div>
          );
        })}
        {budgets.length === 0 && !isAdding && (
          <div className="col-span-full py-12 text-center bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
            <p className="text-gray-500">No budgets set yet. Start by setting a budget for a category!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Budgets;
