import mongoose, { Schema, Document } from 'mongoose';

export interface ITransactionItem {
  name: string;
  quantity: number;
  price: number;
  category: string;
}

export interface ITransaction extends Document {
  userId: string;
  date: Date;
  total: number;
  subtotal: number;
  gst: number;
  rawTotal: number;
  category: string;
  type: 'income' | 'expense';
  paymentMethod: string;
  description?: string;
  driveFileId?: string;
  items: ITransactionItem[];
}

export interface IBudget extends Document {
  userId: string;
  category: string;
  limit: number;
  spent: number;
  period: 'monthly' | 'weekly';
}

export interface IUser extends Document {
  googleId: string;
  email: string;
  name: string;
  accessToken?: string;
  refreshToken?: string;
}

const TransactionItemSchema = new Schema<ITransactionItem>({
  name: { type: String, required: true },
  quantity: { type: Number, required: true },
  price: { type: Number, required: true },
  category: { type: String, required: true },
});

const TransactionSchema = new Schema<ITransaction>({
  userId: { type: String, required: true },
  date: { type: Date, default: Date.now },
  total: { type: Number, required: true },
  subtotal: { type: Number, default: 0 },
  gst: { type: Number, default: 0 },
  rawTotal: { type: Number, default: 0 },
  category: { type: String, required: true },
  type: { type: String, enum: ['income', 'expense'], default: 'expense' },
  paymentMethod: { type: String, default: 'Cash' },
  description: { type: String },
  driveFileId: { type: String },
  items: [TransactionItemSchema],
});

const BudgetSchema = new Schema<IBudget>({
  userId: { type: String, required: true },
  category: { type: String, required: true },
  limit: { type: Number, required: true },
  spent: { type: Number, default: 0 },
  period: { type: String, enum: ['monthly', 'weekly'], default: 'monthly' },
});

const UserSchema = new Schema<IUser>({
  googleId: { type: String, required: true, unique: true },
  email: { type: String, required: true },
  name: { type: String, required: true },
  accessToken: { type: String },
  refreshToken: { type: String },
});

export const Transaction = mongoose.model<ITransaction>('Transaction', TransactionSchema);
export const Budget = mongoose.model<IBudget>('Budget', BudgetSchema);
export const User = mongoose.model<IUser>('User', UserSchema);
