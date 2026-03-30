import { implement } from '@orpc/server';
import { contract } from '../contract';
import { Budget, Transaction } from '../models';

const os = implement(contract);

export const budgetHandlers = {
  getBudgets: os.getBudgets.handler(async ({ context }: any) => {
    if (!context.user) throw new Error('Unauthorized');
    const budgets = await Budget.find({ userId: context.user._id });
    
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const transactions = await Transaction.find({
      userId: context.user._id,
      type: 'expense',
      date: { $gte: startOfMonth }
    });

    return budgets.map(b => {
      const spent = transactions
        .filter(t => t.category === b.category)
        .reduce((sum, t) => sum + t.total, 0);
      return {
        id: b._id.toString(),
        category: b.category,
        limit: b.limit,
        spent,
        period: b.period,
      };
    });
  }),

  upsertBudget: os.upsertBudget.handler(async ({ input, context }: any) => {
    if (!context.user) throw new Error('Unauthorized');
    console.log(`[Budget] Upserting budget for user ${context.user.email}:`, input);
    try {
      const budget = await Budget.findOneAndUpdate(
        { userId: context.user._id.toString(), category: input.category },
        { limit: input.limit, period: input.period },
        { upsert: true, new: true, runValidators: true }
      );
      console.log(`[Budget] Budget saved successfully: ${budget._id}`);
      return {
        id: budget._id.toString(),
        category: budget.category,
        limit: budget.limit,
        period: budget.period as any,
      };
    } catch (error: any) {
      console.error('[Budget] Error upserting budget:', error);
      throw new Error(`Failed to save budget: ${error.message}`);
    }
  }),
};
