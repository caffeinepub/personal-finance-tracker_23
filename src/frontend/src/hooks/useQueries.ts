import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  Budget,
  CategoryTotal,
  MonthlySummary,
  Transaction,
} from "../backend.d";
import { useActor } from "./useActor";

export function useTransactions() {
  const { actor, isFetching } = useActor();
  return useQuery<Transaction[]>({
    queryKey: ["transactions"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllTransactions();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useBudgets() {
  const { actor, isFetching } = useActor();
  return useQuery<Budget[]>({
    queryKey: ["budgets"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllBudgets();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useMonthlySummary(month: string) {
  const { actor, isFetching } = useActor();
  return useQuery<MonthlySummary>({
    queryKey: ["monthlySummary", month],
    queryFn: async () => {
      if (!actor) return { totalIncome: 0, totalExpenses: 0 };
      return actor.getMonthlySummary(month);
    },
    enabled: !!actor && !isFetching && !!month,
  });
}

export function useCategoryTotals(month: string) {
  const { actor, isFetching } = useActor();
  return useQuery<CategoryTotal[]>({
    queryKey: ["categoryTotals", month],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCategoryTotals(month);
    },
    enabled: !!actor && !isFetching && !!month,
  });
}

export function useAddTransaction() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      date: string;
      amount: number;
      transactionType: string;
      category: string;
      description: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      await actor.createTransaction(
        data.date,
        data.amount,
        data.transactionType,
        data.category,
        data.description,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["monthlySummary"] });
      queryClient.invalidateQueries({ queryKey: ["categoryTotals"] });
    },
  });
}

export function useUpdateTransaction() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      id: bigint;
      date: string;
      amount: number;
      transactionType: string;
      category: string;
      description: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      await actor.updateTransaction(
        data.id,
        data.date,
        data.amount,
        data.transactionType,
        data.category,
        data.description,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["monthlySummary"] });
      queryClient.invalidateQueries({ queryKey: ["categoryTotals"] });
    },
  });
}

export function useDeleteTransaction() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      await actor.deleteTransaction(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["monthlySummary"] });
      queryClient.invalidateQueries({ queryKey: ["categoryTotals"] });
    },
  });
}

export function useSetBudget() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { category: string; monthlyLimit: number }) => {
      if (!actor) throw new Error("Not connected");
      await actor.createOrUpdateBudget(data.category, data.monthlyLimit);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["budgets"] });
    },
  });
}

export function useDeleteBudget() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (category: string) => {
      if (!actor) throw new Error("Not connected");
      await actor.deleteBudget(category);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["budgets"] });
    },
  });
}
