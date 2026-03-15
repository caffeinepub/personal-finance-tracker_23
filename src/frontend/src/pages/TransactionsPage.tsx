import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { format } from "date-fns";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import type { Transaction } from "../backend.d";
import TransactionModal from "../components/TransactionModal";
import {
  useAddTransaction,
  useDeleteTransaction,
  useTransactions,
  useUpdateTransaction,
} from "../hooks/useQueries";

const CATEGORIES = [
  "All",
  "Food",
  "Housing",
  "Transport",
  "Entertainment",
  "Health",
  "Education",
  "Shopping",
  "Utilities",
  "Income",
  "Other",
];

function formatCurrency(n: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(n);
}

function formatDate(dateStr: string) {
  try {
    return format(new Date(dateStr), "MMM d, yyyy");
  } catch {
    return dateStr;
  }
}

export default function TransactionsPage() {
  const { data: transactions = [], isLoading } = useTransactions();
  const addMutation = useAddTransaction();
  const updateMutation = useUpdateTransaction();
  const deleteMutation = useDeleteTransaction();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [monthFilter, setMonthFilter] = useState("all");

  // Get unique months
  const months = useMemo(() => {
    const monthSet = new Set(
      transactions
        .map((t) => t.date.slice(0, 7))
        .sort()
        .reverse(),
    );
    return Array.from(monthSet);
  }, [transactions]);

  // Filtered transactions
  const filtered = useMemo(() => {
    return transactions
      .filter((t) => {
        if (typeFilter !== "all" && t.transactionType !== typeFilter)
          return false;
        if (categoryFilter !== "All" && t.category !== categoryFilter)
          return false;
        if (monthFilter !== "all" && !t.date.startsWith(monthFilter))
          return false;
        if (search) {
          const q = search.toLowerCase();
          if (
            !t.description.toLowerCase().includes(q) &&
            !t.category.toLowerCase().includes(q)
          )
            return false;
        }
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [transactions, typeFilter, categoryFilter, monthFilter, search]);

  const handleAdd = () => {
    setEditingTx(null);
    setModalOpen(true);
  };

  const handleEdit = (tx: Transaction) => {
    setEditingTx(tx);
    setModalOpen(true);
  };

  const handleDelete = async (tx: Transaction) => {
    if (!confirm(`Delete "${tx.description}"?`)) return;
    try {
      await deleteMutation.mutateAsync(tx.id);
      toast.success("Transaction deleted");
    } catch {
      toast.error("Failed to delete transaction");
    }
  };

  const handleSave = async (data: {
    date: string;
    amount: number;
    transactionType: string;
    category: string;
    description: string;
  }) => {
    try {
      if (editingTx) {
        await updateMutation.mutateAsync({ id: editingTx.id, ...data });
        toast.success("Transaction updated");
      } else {
        await addMutation.mutateAsync(data);
        toast.success("Transaction added");
      }
      setModalOpen(false);
    } catch {
      toast.error("Failed to save transaction");
    }
  };

  const isSaving = addMutation.isPending || updateMutation.isPending;

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="font-display font-bold text-3xl text-foreground">
            Transactions
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {transactions.length} total transaction
            {transactions.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Button
          onClick={handleAdd}
          className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2"
          data-ocid="transactions.add.primary_button"
        >
          <Plus className="w-4 h-4" />
          Add Transaction
        </Button>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex flex-col sm:flex-row gap-3"
      >
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search transactions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-card border-border text-foreground placeholder:text-muted-foreground"
            data-ocid="transactions.search_input"
          />
        </div>

        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger
            className="w-full sm:w-36 bg-card border-border text-foreground"
            data-ocid="transactions.type.select"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-card border-border">
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="income">Income</SelectItem>
            <SelectItem value="expense">Expense</SelectItem>
          </SelectContent>
        </Select>

        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger
            className="w-full sm:w-40 bg-card border-border text-foreground"
            data-ocid="transactions.category.select"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-card border-border">
            {CATEGORIES.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={monthFilter} onValueChange={setMonthFilter}>
          <SelectTrigger
            className="w-full sm:w-40 bg-card border-border text-foreground"
            data-ocid="transactions.month.select"
          >
            <SelectValue placeholder="All Months" />
          </SelectTrigger>
          <SelectContent className="bg-card border-border">
            <SelectItem value="all">All Months</SelectItem>
            {months.map((m) => (
              <SelectItem key={m} value={m}>
                {format(new Date(`${m}-01`), "MMMM yyyy")}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </motion.div>

      {/* Table */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.15 }}
        className="card-glow rounded-xl bg-card overflow-hidden"
      >
        {isLoading ? (
          <div className="p-6 space-y-3" data-ocid="transactions.loading_state">
            {Array.from({ length: 5 }, (_, i) => (
              <Skeleton
                key={`tx-skel-${String(i)}`}
                className="h-12 rounded-lg"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center py-16 gap-3"
            data-ocid="transactions.empty_state"
          >
            <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center">
              <ArrowUpRight className="w-6 h-6 text-muted-foreground" />
            </div>
            <p className="font-medium text-foreground">No transactions found</p>
            <p className="text-sm text-muted-foreground">
              {transactions.length === 0
                ? "Start by adding your first transaction"
                : "Try adjusting your filters"}
            </p>
            {transactions.length === 0 && (
              <Button
                onClick={handleAdd}
                variant="outline"
                size="sm"
                className="mt-2 border-border"
                data-ocid="transactions.empty.add.button"
              >
                <Plus className="w-4 h-4 mr-2" /> Add Transaction
              </Button>
            )}
          </div>
        ) : (
          <Table data-ocid="transactions.table">
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
                  Date
                </TableHead>
                <TableHead className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
                  Description
                </TableHead>
                <TableHead className="text-muted-foreground text-xs font-medium uppercase tracking-wide hidden md:table-cell">
                  Category
                </TableHead>
                <TableHead className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
                  Type
                </TableHead>
                <TableHead className="text-muted-foreground text-xs font-medium uppercase tracking-wide text-right">
                  Amount
                </TableHead>
                <TableHead className="w-20" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((tx, i) => (
                <TableRow
                  key={tx.id.toString()}
                  className="border-border hover:bg-muted/40 transition-colors"
                  data-ocid={`transactions.item.${i + 1}`}
                >
                  <TableCell className="text-muted-foreground text-sm">
                    {formatDate(tx.date)}
                  </TableCell>
                  <TableCell className="font-medium text-foreground text-sm">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 ${
                          tx.transactionType === "income"
                            ? "bg-income"
                            : "bg-expense"
                        }`}
                      >
                        {tx.transactionType === "income" ? (
                          <ArrowDownLeft className="w-3 h-3 text-income" />
                        ) : (
                          <ArrowUpRight className="w-3 h-3 text-expense" />
                        )}
                      </div>
                      {tx.description}
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                      {tx.category}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={
                        tx.transactionType === "income"
                          ? "text-xs font-medium border-income/30 text-income bg-income"
                          : "text-xs font-medium border-expense/30 text-expense bg-expense"
                      }
                    >
                      {tx.transactionType}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-mono font-semibold">
                    <span
                      className={
                        tx.transactionType === "income"
                          ? "text-income"
                          : "text-expense"
                      }
                    >
                      {tx.transactionType === "income" ? "+" : "-"}
                      {formatCurrency(tx.amount)}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1 justify-end">
                      <button
                        type="button"
                        onClick={() => handleEdit(tx)}
                        className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                        data-ocid={`transactions.edit_button.${i + 1}`}
                        title="Edit"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(tx)}
                        className="p-1.5 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                        data-ocid={`transactions.delete_button.${i + 1}`}
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </motion.div>

      <TransactionModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        transaction={editingTx}
        isSaving={isSaving}
      />
    </div>
  );
}
