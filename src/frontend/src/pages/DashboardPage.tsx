import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { format, startOfMonth, subMonths } from "date-fns";
import {
  ArrowUpRight,
  PiggyBank,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { motion } from "motion/react";
import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Page } from "../App";
import {
  useCategoryTotals,
  useMonthlySummary,
  useTransactions,
} from "../hooks/useQueries";

const PIE_COLORS = [
  "oklch(0.70 0.17 162)",
  "oklch(0.62 0.22 15)",
  "oklch(0.78 0.16 195)",
  "oklch(0.75 0.14 80)",
  "oklch(0.65 0.16 290)",
  "oklch(0.70 0.18 45)",
  "oklch(0.68 0.12 240)",
  "oklch(0.72 0.15 120)",
];

function formatCurrency(n: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

function StatCard({
  title,
  value,
  sub,
  icon: Icon,
  color,
  index,
}: {
  title: string;
  value: string;
  sub: string;
  icon: React.ElementType;
  color: string;
  index: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4, ease: "easeOut" }}
    >
      <Card className="card-glow bg-card border-transparent">
        <CardContent className="p-5">
          <div className="flex items-start justify-between mb-4">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: `${color}20` }}
            >
              <Icon className="w-5 h-5" style={{ color }} />
            </div>
            <ArrowUpRight className="w-4 h-4 text-muted-foreground" />
          </div>
          <p className="text-muted-foreground text-xs font-medium uppercase tracking-wide mb-1">
            {title}
          </p>
          <p className="font-display font-bold text-2xl text-foreground">
            {value}
          </p>
          <p className="text-muted-foreground text-xs mt-1">{sub}</p>
        </CardContent>
      </Card>
    </motion.div>
  );
}

interface DashboardPageProps {
  onNavigate: (page: Page) => void;
}

export default function DashboardPage({ onNavigate }: DashboardPageProps) {
  const now = new Date();
  const currentMonth = format(now, "yyyy-MM");
  const currentMonthLabel = format(now, "MMMM yyyy");

  const { data: summary, isLoading: summaryLoading } =
    useMonthlySummary(currentMonth);
  const { data: categoryTotals, isLoading: categoryLoading } =
    useCategoryTotals(currentMonth);
  const { data: allTransactions } = useTransactions();

  // Build last 6 months bar chart data
  // biome-ignore lint/correctness/useExhaustiveDependencies: currentMonth captures time
  const barData = useMemo(() => {
    return Array.from({ length: 6 }, (_, i) => {
      const d = subMonths(startOfMonth(now), 5 - i);
      return {
        month: format(d, "MMM"),
        monthKey: format(d, "yyyy-MM"),
        income: 0,
        expenses: 0,
      };
    });
    // eslint-disable-next-line
  }, [currentMonth]);

  // Populate bar data from all transactions
  const barDataWithValues = useMemo(() => {
    if (!allTransactions) return barData;
    const copy = barData.map((d) => ({ ...d }));
    for (const tx of allTransactions) {
      const monthKey = tx.date.slice(0, 7);
      const entry = copy.find((d) => d.monthKey === monthKey);
      if (!entry) continue;
      if (tx.transactionType === "income") {
        entry.income += tx.amount;
      } else {
        entry.expenses += tx.amount;
      }
    }
    return copy;
  }, [allTransactions, barData]);

  const income = summary?.totalIncome ?? 0;
  const expenses = summary?.totalExpenses ?? 0;
  const balance = income - expenses;
  const savingsRate =
    income > 0 ? Math.round(((income - expenses) / income) * 100) : 0;

  const pieData = (categoryTotals ?? [])
    .filter((c) => c.total > 0)
    .map((c) => ({
      name: c.category,
      value: c.total,
    }));

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <p className="text-muted-foreground text-sm font-medium uppercase tracking-wider mb-1">
          {currentMonthLabel}
        </p>
        <h1 className="font-display font-bold text-3xl text-foreground">
          Financial Overview
        </h1>
      </motion.div>

      {/* Summary Cards */}
      {summaryLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton
              key={`dash-skel-${String(i)}`}
              className="h-32 rounded-xl"
              data-ocid="dashboard.loading_state"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Net Balance"
            value={formatCurrency(balance)}
            sub="Income minus expenses"
            icon={Wallet}
            color="oklch(0.70 0.17 162)"
            index={0}
          />
          <StatCard
            title="Monthly Income"
            value={formatCurrency(income)}
            sub={currentMonthLabel}
            icon={TrendingUp}
            color="oklch(0.70 0.17 162)"
            index={1}
          />
          <StatCard
            title="Monthly Expenses"
            value={formatCurrency(expenses)}
            sub={currentMonthLabel}
            icon={TrendingDown}
            color="oklch(0.62 0.22 15)"
            index={2}
          />
          <StatCard
            title="Savings Rate"
            value={`${savingsRate}%`}
            sub="Of income saved"
            icon={PiggyBank}
            color="oklch(0.75 0.14 80)"
            index={3}
          />
        </div>
      )}

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Bar Chart */}
        <motion.div
          className="lg:col-span-3"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          <Card className="card-glow bg-card border-transparent h-full">
            <CardHeader className="pb-2">
              <CardTitle className="font-display text-base font-semibold text-foreground">
                Income vs Expenses
              </CardTitle>
              <p className="text-xs text-muted-foreground">Last 6 months</p>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="h-56" data-ocid="dashboard.chart_point">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={barDataWithValues}
                    barGap={4}
                    barCategoryGap="30%"
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="oklch(0.24 0.02 265)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="month"
                      tick={{ fill: "oklch(0.55 0.02 265)", fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: "oklch(0.55 0.02 265)", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) =>
                        `$${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`
                      }
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "oklch(0.17 0.022 265)",
                        border: "1px solid oklch(0.24 0.02 265)",
                        borderRadius: "8px",
                        color: "oklch(0.95 0.01 265)",
                        fontSize: 12,
                      }}
                      formatter={(value: number) => formatCurrency(value)}
                    />
                    <Bar
                      dataKey="income"
                      name="Income"
                      fill="oklch(0.70 0.17 162)"
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      dataKey="expenses"
                      name="Expenses"
                      fill="oklch(0.62 0.22 15)"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="flex items-center gap-4 mt-3">
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-sm bg-chart-1" />
                  <span className="text-xs text-muted-foreground">Income</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-sm bg-chart-2" />
                  <span className="text-xs text-muted-foreground">
                    Expenses
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
        <motion.div
          className="lg:col-span-2"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
        >
          <Card className="card-glow bg-card border-transparent h-full">
            <CardHeader className="pb-2">
              <CardTitle className="font-display text-base font-semibold text-foreground">
                Spending by Category
              </CardTitle>
              <p className="text-xs text-muted-foreground">
                {currentMonthLabel}
              </p>
            </CardHeader>
            <CardContent className="pt-0">
              {categoryLoading ? (
                <Skeleton className="h-56 rounded-lg" />
              ) : pieData.length === 0 ? (
                <div
                  className="h-56 flex flex-col items-center justify-center gap-2"
                  data-ocid="dashboard.spending.empty_state"
                >
                  <p className="text-muted-foreground text-sm">
                    No spending this month
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate("transactions")}
                    className="text-xs text-primary hover:underline"
                    data-ocid="dashboard.add_transaction.link"
                  >
                    Add a transaction →
                  </button>
                </div>
              ) : (
                <div className="h-56" data-ocid="dashboard.pie.chart_point">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="45%"
                        innerRadius={55}
                        outerRadius={80}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {pieData.map((_, index) => (
                          <Cell
                            key={`cell-${pieData[index].name}`}
                            fill={PIE_COLORS[index % PIE_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "oklch(0.17 0.022 265)",
                          border: "1px solid oklch(0.24 0.02 265)",
                          borderRadius: "8px",
                          color: "oklch(0.95 0.01 265)",
                          fontSize: 12,
                        }}
                        formatter={(value: number) => formatCurrency(value)}
                      />
                      <Legend
                        iconType="circle"
                        iconSize={8}
                        formatter={(value) => (
                          <span
                            style={{
                              color: "oklch(0.65 0.02 265)",
                              fontSize: 11,
                            }}
                          >
                            {value}
                          </span>
                        )}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
      <footer className="text-center pt-4">
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()}. Built with ❤️ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
