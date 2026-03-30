import { implement } from '@orpc/server';
import { contract } from '../contract';
import { Transaction } from '../models';

const os = implement(contract);

export const transactionHandlers = {
  getTransactions: os.getTransactions.handler(async ({ context }: any) => {
    if (!context.user) throw new Error('Unauthorized');
    console.log(`[Data] Fetching transactions for user: ${context.user.email}`);
    const transactions = await Transaction.find({ userId: context.user._id }).sort({ date: -1 });
    return transactions.map(e => ({
      id: e._id.toString(),
      date: e.date.toISOString(),
      total: e.total,
      subtotal: e.subtotal,
      gst: e.gst,
      rawTotal: e.rawTotal,
      category: e.category,
      type: e.type,
      paymentMethod: e.paymentMethod,
      description: e.description,
      driveFileId: e.driveFileId,
      items: e.items.map(i => ({
          name: i.name,
          quantity: i.quantity,
          price: i.price,
          category: i.category
      })),
    }));
  }),

  createTransaction: os.createTransaction.handler(async ({ input, context }: any) => {
    if (!context.user) throw new Error('Unauthorized');
    console.log(`[Data] Creating transaction for ${context.user.email}`);
    try {
      const transactionDate = input.date && !isNaN(Date.parse(input.date)) 
        ? new Date(input.date) 
        : new Date();

      const transaction = await Transaction.create({
        userId: context.user._id,
        date: transactionDate,
        total: input.total,
        subtotal: input.subtotal || input.total,
        gst: input.gst || 0,
        rawTotal: input.rawTotal || input.total,
        category: input.category,
        type: input.type,
        paymentMethod: input.paymentMethod,
        description: input.description,
        driveFileId: input.driveFileId,
        items: input.items,
      });
      console.log(`[Data] Transaction created with ID: ${transaction._id}`);
      return { ...input, id: transaction._id.toString() };
    } catch (error: any) {
      console.error('[Data] Error creating transaction:', error);
      throw new Error(`Failed to create transaction: ${error.message}`);
    }
  }),

  getSummary: os.getSummary.handler(async ({ context }: any) => {
    if (!context.user) throw new Error('Unauthorized');
    const transactions = await Transaction.find({ userId: context.user._id });
    
    let totalIncome = 0;
    let totalExpense = 0;
    const categories: Record<string, number> = {};
    const methods: Record<string, number> = {};
    const trends: Record<string, { income: number; expense: number }> = {};

    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const last6Months = Array.from({ length: 6 }, (_, i) => {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const m = monthNames[d.getMonth()];
      const y = d.getFullYear().toString().slice(-2);
      return `${m} ${y}`;
    }).reverse();

    last6Months.forEach(m => trends[m] = { income: 0, expense: 0 });

    transactions.forEach(t => {
      const tDate = new Date(t.date);
      const m = monthNames[tDate.getMonth()];
      const y = tDate.getFullYear().toString().slice(-2);
      const monthYear = `${m} ${y}`;

      if (t.type === 'income') {
        totalIncome += t.total;
        if (trends[monthYear]) trends[monthYear].income += t.total;
      } else {
        totalExpense += t.total;
        categories[t.category] = (categories[t.category] || 0) + t.total;
        if (trends[monthYear]) trends[monthYear].expense += t.total;
      }
      methods[t.paymentMethod] = (methods[t.paymentMethod] || 0) + t.total;
    });

    return {
      totalBalance: totalIncome - totalExpense,
      totalIncome,
      totalExpense,
      categoryBreakdown: Object.entries(categories).map(([category, amount]) => ({ category, amount })),
      paymentMethodBreakdown: Object.entries(methods).map(([method, amount]) => ({ method, amount })),
      monthlyTrends: Object.entries(trends).map(([month, data]) => ({ month, ...data })),
    };
  }),
};
