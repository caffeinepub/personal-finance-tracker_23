# Personal Financial Tracker

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- Dashboard with summary cards: total balance, income, expenses, savings rate
- Transaction list with date, category, description, amount, type (income/expense)
- Add/edit/delete transactions via modal form
- Category management (predefined + custom): Food, Housing, Transport, Entertainment, Health, Income, etc.
- Monthly budget view with spending vs. budget per category
- Simple charts: monthly spending trend and category breakdown (pie/bar)
- Filter/search transactions by date range, category, type
- Authorization so data is private per user

### Modify
N/A

### Remove
N/A

## Implementation Plan
1. Backend: User-scoped data storage for transactions and budgets. CRUD for transactions (id, date, amount, type, category, description). CRUD for budgets (category, monthly limit). Summary queries (totals by month, by category).
2. Frontend: Dashboard page, Transactions page, Budgets page. Navigation sidebar. Chart components for spending trends and category breakdown. Add/edit transaction modal. Responsive layout.
3. Authorization component for login/user isolation.
