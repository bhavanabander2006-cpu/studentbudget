
export type TransactionType = 'income' | 'expense';

export type Category = 
  | 'Tuition' 
  | 'Textbooks' 
  | 'Rent' 
  | 'Food' 
  | 'Transport' 
  | 'Entertainment' 
  | 'Scholarship' 
  | 'Part-time Job' 
  | 'Pocket Money'
  | 'Coffee' 
  | 'Utilities' 
  | 'Tiffin'
  | 'Metro/Bus'
  | 'Other';

export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  category: Category;
  type: TransactionType;
}

export interface Budget {
  category: Category;
  limit: number;
}

export interface UserProfile {
  name: string;
  university: string;
  avatar: string;
}

export interface SavingsGoal {
  id: string;
  name: string;
  target: number;
  current: number;
}

export interface Subscription {
  id: string;
  name: string;
  amount: number;
  dueDate: number; // Day of month (1-31)
}

export interface Summary {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  savings: number;
  healthScore: number;
  overallBudget?: number;
}
