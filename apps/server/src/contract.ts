import { oc } from '@orpc/contract';
import { z } from 'zod';

const TransactionItemSchema = z.object({
  name: z.string().optional(),
  quantity: z.number().optional(),
  price: z.number().optional(),
  category: z.string().optional(),
});

const TransactionSchema = z.object({
  id: z.string().optional(),
  date: z.string().optional(),
  total: z.number().optional(),
  subtotal: z.number().optional(),
  gst: z.number().optional(),
  rawTotal: z.number().optional(),
  category: z.string().optional(),
  type: z.enum(['income', 'expense']).optional(),
  paymentMethod: z.string().optional(),
  description: z.string().optional(),
  driveFileId: z.string().optional(),
  items: z.array(TransactionItemSchema).optional(),
});

const BudgetSchema = z.object({
  id: z.string().optional(),
  category: z.string(),
  limit: z.number(),
  spent: z.number().optional(),
  period: z.enum(['monthly', 'weekly']),
});

const SummarySchema = z.object({
  totalBalance: z.number(),
  totalIncome: z.number(),
  totalExpense: z.number(),
  categoryBreakdown: z.array(z.object({
    category: z.string(),
    amount: z.number(),
  })),
  paymentMethodBreakdown: z.array(z.object({
    method: z.string(),
    amount: z.number(),
  })),
  monthlyTrends: z.array(z.object({
    month: z.string(),
    income: z.number(),
    expense: z.number(),
  })),
});

export const contract = oc.router({
  getAuthUrl: oc.route({ method: 'GET', path: '/auth/url' })
    .output(z.object({ url: z.string() })),
    
  callback: oc.route({ method: 'POST', path: '/auth/callback' })
    .input(z.object({ code: z.string() }))
    .output(z.object({ token: z.string() })),

  getTransactions: oc.route({ method: 'GET', path: '/transactions' })
    .output(z.array(TransactionSchema)),
  
  createTransaction: oc.route({ method: 'POST', path: '/transactions' })
    .input(TransactionSchema)
    .output(TransactionSchema),

  getSummary: oc.route({ method: 'GET', path: '/summary' })
    .output(SummarySchema),

  getBudgets: oc.route({ method: 'GET', path: '/budgets' })
    .output(z.array(BudgetSchema)),

  upsertBudget: oc.route({ method: 'POST', path: '/budgets' })
    .input(BudgetSchema)
    .output(BudgetSchema),
  
  parseReceipt: oc.route({ method: 'POST', path: '/parse/receipt' })
    .input(z.object({ image: z.string() }))
    .output(z.any()),
    
  parseVoice: oc.route({ method: 'POST', path: '/parse/voice' })
    .input(z.object({ text: z.string() }))
    .output(z.any()),

  getReceiptUrl: oc.route({ method: 'GET', path: '/receipt' })
    .input(z.object({ fileId: z.string() }))
    .output(z.object({ 
      url: z.string(),
      thumbnail: z.string().optional()
    })),
});
