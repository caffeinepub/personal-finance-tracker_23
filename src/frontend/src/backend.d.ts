import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Budget {
    monthlyLimit: number;
    category: string;
}
export interface CategoryTotal {
    total: number;
    category: string;
}
export interface MonthlySummary {
    totalIncome: number;
    totalExpenses: number;
}
export interface UserProfile {
    name: string;
}
export interface Transaction {
    id: bigint;
    transactionType: string;
    date: string;
    description: string;
    category: string;
    amount: number;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createOrUpdateBudget(category: string, monthlyLimit: number): Promise<void>;
    createTransaction(date: string, amount: number, transactionType: string, category: string, description: string): Promise<void>;
    deleteBudget(category: string): Promise<void>;
    deleteTransaction(id: bigint): Promise<void>;
    getAllBudgets(): Promise<Array<Budget>>;
    getAllTransactions(): Promise<Array<Transaction>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCategoryTotals(month: string): Promise<Array<CategoryTotal>>;
    getMonthlySummary(month: string): Promise<MonthlySummary>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateTransaction(id: bigint, date: string, amount: number, transactionType: string, category: string, description: string): Promise<void>;
}
