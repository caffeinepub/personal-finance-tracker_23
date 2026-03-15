import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import {
  AlertTriangle,
  Loader2,
  Pencil,
  Plus,
  Target,
  Trash2,
} from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  useBudgets,
  useCategoryTotals,
  useDeleteBudget,
  useSetBudget,
} from "../hooks/useQueries";

const CATEGORIES = [
  "Food",
  "Housing",
  "Transport",
  "Entertainment",
  "Health",
  "Education",
  "Shopping",
  "Utilities",
  "Other",
];

const CATEGORY_ICONS: Record<string, string> = {
  Food: "🍽️",
  Housing: "🏠",
  Transport: "🚗",
  Entertainment: "🎬",
  Health: "💊",
  Education: "📚",
  Shopping: "🛍️",
  Utilities: "💡",
  Other: "📋",
};

function formatCurrency(n: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

interface BudgetFormProps {
  open: boolean;
  onClose: () => void;
  initialCategory?: string;
  initialLimit?: number;
  onSave: (category: string, limit: number) => Promise<void>;
  isSaving: boolean;
}

function BudgetForm({
  open,
  onClose,
  initialCategory,
  initialLimit,
  onSave,
  isSaving,
}: BudgetFormProps) {
  const [category, setCategory] = useState(initialCategory ?? "Food");
  const [limit, setLimit] = useState(initialLimit?.toString() ?? "");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!limit || Number.isNaN(Number(limit)) || Number(limit) <= 0) {
      setError("Enter a valid monthly limit");
      return;
    }
    setError("");
    await onSave(category, Number(limit));
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className="bg-card border-border max-w-sm"
        data-ocid="budget.dialog"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-lg">
            {initialLimit ? "Edit Budget" : "Add Budget"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Category
            </Label>
            <Select
              value={category}
              onValueChange={setCategory}
              disabled={!!initialCategory}
            >
              <SelectTrigger
                className="bg-muted border-border text-foreground"
                data-ocid="budget.category.select"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-card border-border">
                {CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {CATEGORY_ICONS[c] ?? ""} {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="budget-limit"
              className="text-xs font-medium text-muted-foreground uppercase tracking-wide"
            >
              Monthly Limit ($)
            </Label>
            <Input
              id="budget-limit"
              type="number"
              min="1"
              step="1"
              value={limit}
              onChange={(e) => setLimit(e.target.value)}
              placeholder="500"
              className="bg-muted border-border text-foreground placeholder:text-muted-foreground font-mono"
              data-ocid="budget.limit.input"
            />
            {error && (
              <p
                className="text-xs text-destructive"
                data-ocid="budget.limit.error_state"
              >
                {error}
              </p>
            )}
          </div>

          <div className="flex gap-3 pt-1">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1 border-border"
              data-ocid="budget.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSaving}
              className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
              data-ocid="budget.submit_button"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...
                </>
              ) : (
                "Save Budget"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function BudgetsPage() {
  const currentMonth = format(new Date(), "yyyy-MM");
  const { data: budgets = [], isLoading: budgetsLoading } = useBudgets();
  const { data: categoryTotals = [] } = useCategoryTotals(currentMonth);
  const setBudget = useSetBudget();
  const deleteBudget = useDeleteBudget();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<string | undefined>();
  const [editingLimit, setEditingLimit] = useState<number | undefined>();

  const spendingMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const c of categoryTotals) {
      map[c.category] = c.total;
    }
    return map;
  }, [categoryTotals]);

  const handleAdd = () => {
    setEditingCategory(undefined);
    setEditingLimit(undefined);
    setModalOpen(true);
  };

  const handleEdit = (category: string, limit: number) => {
    setEditingCategory(category);
    setEditingLimit(limit);
    setModalOpen(true);
  };

  const handleSave = async (category: string, limit: number) => {
    try {
      await setBudget.mutateAsync({ category, monthlyLimit: limit });
      toast.success("Budget saved");
      setModalOpen(false);
    } catch {
      toast.error("Failed to save budget");
    }
  };

  const handleDelete = async (category: string) => {
    if (!confirm(`Delete budget for ${category}?`)) return;
    try {
      await deleteBudget.mutateAsync(category);
      toast.success("Budget deleted");
    } catch {
      toast.error("Failed to delete budget");
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="font-display font-bold text-3xl text-foreground">
            Budgets
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {format(new Date(), "MMMM yyyy")} — {budgets.length} budget
            {budgets.length !== 1 ? "s" : ""} set
          </p>
        </div>
        <Button
          onClick={handleAdd}
          className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2"
          data-ocid="budgets.add.primary_button"
        >
          <Plus className="w-4 h-4" />
          Add Budget
        </Button>
      </motion.div>

      {/* Budget list */}
      {budgetsLoading ? (
        <div className="space-y-3" data-ocid="budgets.loading_state">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton
              key={`budget-skel-${String(i)}`}
              className="h-28 rounded-xl"
            />
          ))}
        </div>
      ) : budgets.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="card-glow rounded-xl bg-card flex flex-col items-center justify-center py-16 gap-3"
          data-ocid="budgets.empty_state"
        >
          <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center">
            <Target className="w-6 h-6 text-muted-foreground" />
          </div>
          <p className="font-medium text-foreground">No budgets yet</p>
          <p className="text-sm text-muted-foreground">
            Set monthly limits to track your spending
          </p>
          <Button
            onClick={handleAdd}
            variant="outline"
            size="sm"
            className="mt-2 border-border"
            data-ocid="budgets.empty.add.button"
          >
            <Plus className="w-4 h-4 mr-2" /> Create First Budget
          </Button>
        </motion.div>
      ) : (
        <div className="space-y-4">
          {budgets.map((budget, i) => {
            const spent = spendingMap[budget.category] ?? 0;
            const pct =
              budget.monthlyLimit > 0
                ? Math.min((spent / budget.monthlyLimit) * 100, 100)
                : 0;
            const remaining = budget.monthlyLimit - spent;
            const isOver = spent > budget.monthlyLimit;
            const isWarning = pct >= 80 && !isOver;

            return (
              <motion.div
                key={budget.category}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06, duration: 0.4 }}
              >
                <Card
                  className="card-glow bg-card border-transparent"
                  data-ocid={`budgets.item.${i + 1}`}
                >
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="text-2xl">
                          {CATEGORY_ICONS[budget.category] ?? "📋"}
                        </div>
                        <div>
                          <p className="font-semibold text-foreground">
                            {budget.category}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {formatCurrency(spent)} of{" "}
                            {formatCurrency(budget.monthlyLimit)} spent
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        {isWarning && (
                          <AlertTriangle className="w-4 h-4 text-chart-4 mr-1" />
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            handleEdit(budget.category, budget.monthlyLimit)
                          }
                          className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                          data-ocid={`budgets.edit_button.${i + 1}`}
                          title="Edit budget"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(budget.category)}
                          className="p-1.5 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                          data-ocid={`budgets.delete_button.${i + 1}`}
                          title="Delete budget"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Progress
                        value={pct}
                        className="h-2 bg-muted"
                        style={
                          {
                            // Override progress bar color based on status
                            // We use a CSS var approach via inline style on the indicator
                          }
                        }
                        data-state={
                          isOver ? "over" : isWarning ? "warning" : "ok"
                        }
                      />
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">
                          {pct.toFixed(0)}% used
                        </span>
                        <span
                          className={`text-xs font-medium ${
                            isOver
                              ? "text-expense"
                              : isWarning
                                ? "text-chart-4"
                                : "text-income"
                          }`}
                        >
                          {isOver
                            ? `${formatCurrency(Math.abs(remaining))} over budget`
                            : `${formatCurrency(remaining)} remaining`}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}

      <BudgetForm
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        initialCategory={editingCategory}
        initialLimit={editingLimit}
        onSave={handleSave}
        isSaving={setBudget.isPending}
      />
    </div>
  );
}
