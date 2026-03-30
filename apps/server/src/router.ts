import { implement } from '@orpc/server';
import { contract } from './contract';
import { authHandlers } from './handlers/auth';
import { transactionHandlers } from './handlers/transactions';
import { budgetHandlers } from './handlers/budgets';
import { aiHandlers } from './handlers/ai';

const os = implement(contract);

export const router = os.router({
  ...authHandlers,
  ...transactionHandlers,
  ...budgetHandlers,
  ...aiHandlers,
});
