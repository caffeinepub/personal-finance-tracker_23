import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import type { Transaction } from "../backend.d";

const CATEGORIES = [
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

interface TransactionModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: {
    date: string;
    amount: number;
    transactionType: string;
    category: string;
    description: string;
  }) => Promise<void>;
  transaction?: Transaction | null;
  isSaving: boolean;
}

export default function TransactionModal({
  open,
  onClose,
  onSave,
  transaction,
  isSaving,
}: TransactionModalProps) {
  const isEdit = !!transaction;

  const today = new Date().toISOString().split("T")[0];

  const [date, setDate] = useState(today);
  const [type, setType] = useState<"income" | "expense">("expense");
  const [category, setCategory] = useState("Food");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  // biome-ignore lint/correctness/useExhaustiveDependencies: today is derived from render time
  useEffect(() => {
    if (transaction) {
      setDate(transaction.date);
      setType(transaction.transactionType as "income" | "expense");
      setCategory(transaction.category);
      setDescription(transaction.description);
      setAmount(transaction.amount.toString());
    } else {
      setDate(today);
      setType("expense");
      setCategory("Food");
      setDescription("");
      setAmount("");
    }
    setErrors({});
  }, [transaction, open]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!date) newErrors.date = "Date is required";
    if (!description.trim()) newErrors.description = "Description is required";
    if (!amount || Number.isNaN(Number(amount)) || Number(amount) <= 0)
      newErrors.amount = "Enter a valid amount";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    await onSave({
      date,
      amount: Number(amount),
      transactionType: type,
      category,
      description: description.trim(),
    });
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className="bg-card border-border max-w-md"
        data-ocid="transaction.dialog"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-lg">
            {isEdit ? "Edit Transaction" : "Add Transaction"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          {/* Type toggle */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Type
            </Label>
            <div className="flex rounded-lg overflow-hidden border border-border">
              <button
                type="button"
                onClick={() => setType("expense")}
                data-ocid="transaction.type.toggle"
                className={`flex-1 py-2 text-sm font-medium transition-colors ${
                  type === "expense"
                    ? "bg-expense/20 text-expense border-expense/30"
                    : "bg-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                Expense
              </button>
              <button
                type="button"
                onClick={() => setType("income")}
                data-ocid="transaction.type.toggle"
                className={`flex-1 py-2 text-sm font-medium transition-colors ${
                  type === "income"
                    ? "bg-income/20 text-income"
                    : "bg-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                Income
              </button>
            </div>
          </div>

          {/* Date */}
          <div className="space-y-1.5">
            <Label
              htmlFor="tx-date"
              className="text-xs font-medium text-muted-foreground uppercase tracking-wide"
            >
              Date
            </Label>
            <Input
              id="tx-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="bg-muted border-border text-foreground"
              data-ocid="transaction.date.input"
            />
            {errors.date && (
              <p
                className="text-xs text-destructive"
                data-ocid="transaction.date.error_state"
              >
                {errors.date}
              </p>
            )}
          </div>

          {/* Category */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Category
            </Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger
                className="bg-muted border-border text-foreground"
                data-ocid="transaction.category.select"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-card border-border">
                {CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label
              htmlFor="tx-desc"
              className="text-xs font-medium text-muted-foreground uppercase tracking-wide"
            >
              Description
            </Label>
            <Input
              id="tx-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Grocery run at Whole Foods"
              className="bg-muted border-border text-foreground placeholder:text-muted-foreground"
              data-ocid="transaction.description.input"
            />
            {errors.description && (
              <p
                className="text-xs text-destructive"
                data-ocid="transaction.description.error_state"
              >
                {errors.description}
              </p>
            )}
          </div>

          {/* Amount */}
          <div className="space-y-1.5">
            <Label
              htmlFor="tx-amount"
              className="text-xs font-medium text-muted-foreground uppercase tracking-wide"
            >
              Amount ($)
            </Label>
            <Input
              id="tx-amount"
              type="number"
              min="0"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="bg-muted border-border text-foreground placeholder:text-muted-foreground font-mono"
              data-ocid="transaction.amount.input"
            />
            {errors.amount && (
              <p
                className="text-xs text-destructive"
                data-ocid="transaction.amount.error_state"
              >
                {errors.amount}
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1 border-border hover:bg-muted"
              data-ocid="transaction.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSaving}
              className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
              data-ocid="transaction.submit_button"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : isEdit ? (
                "Update"
              ) : (
                "Add Transaction"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
