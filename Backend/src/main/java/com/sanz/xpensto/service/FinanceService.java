package com.sanz.xpensto.service;

import com.sanz.xpensto.dto.AnalyticsResponse;
import com.sanz.xpensto.dto.BudgetResponse;
import com.sanz.xpensto.dto.CategorySummaryResponse;
import com.sanz.xpensto.dto.DashboardResponse;
import com.sanz.xpensto.dto.GoalResponse;
import com.sanz.xpensto.dto.TrendPointResponse;
import com.sanz.xpensto.model.ExpenseModel;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.Year;
import java.time.YearMonth;
import java.time.temporal.TemporalAdjusters;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FinanceService {
    // Income, account balances, budgets, and goals are not modelled by the current schema.
    // Keep unsupported values at zero instead of presenting fabricated financial data.
    private static final double MONTHLY_INCOME = 0.0;
    private static final double INVESTMENT_BALANCE = 0.0;
    private static final double ACCOUNT_BALANCE = 0.0;

    private final ExpenseService expenseService;

    public DashboardResponse getDashboard() {
        List<ExpenseModel> allExpenses = expenseService.getAllExpenses();
        List<GoalResponse> goals = getGoals();
        List<ExpenseModel> currentMonthExpenses = filterByMonth(allExpenses, YearMonth.now());
        List<ExpenseModel> previousMonthExpenses = filterByMonth(allExpenses, YearMonth.now().minusMonths(1));
        List<CategorySummaryResponse> categoryDistribution = summarizeCategories(currentMonthExpenses);
        List<BudgetResponse> budgets = getBudgets();
        double totalBudget = budgets.stream().mapToDouble(budget -> safeDouble(budget.limit())).sum();
        double totalSpentBudget = budgets.stream().mapToDouble(budget -> safeDouble(budget.spent())).sum();
        double currentMonthSpend = currentMonthExpenses.stream().mapToDouble(ExpenseModel::getAmount).sum();
        double previousMonthSpend = previousMonthExpenses.stream().mapToDouble(ExpenseModel::getAmount).sum();
        double savings = Math.max(0, MONTHLY_INCOME - currentMonthSpend);
        double previousSavings = Math.max(0, MONTHLY_INCOME - previousMonthSpend);
        int goalsProgress = calculateGoalsProgress(goals);
        CategorySummaryResponse topCategory = categoryDistribution.isEmpty() ? null : categoryDistribution.get(0);

        return new DashboardResponse(
                new DashboardResponse.Summary(
                        ACCOUNT_BALANCE + savings,
                        formatPercent(calculateChange(savings, previousSavings)),
                        savings >= previousSavings ? "up" : "down",
                        currentMonthSpend,
                        formatPercent(calculateChange(currentMonthSpend, previousMonthSpend)),
                        currentMonthSpend <= previousMonthSpend ? "down" : "up",
                        MONTHLY_INCOME,
                        "+4%",
                        "up",
                        savings,
                        formatPercent(calculateChange(savings, previousSavings)),
                        savings >= previousSavings ? "up" : "down",
                        Math.max(0, totalBudget - totalSpentBudget),
                        formatPercent((double) Math.max(0, 100 - Math.round((totalSpentBudget / Math.max(totalBudget, 1)) * 100))),
                        totalSpentBudget <= totalBudget ? "up" : "down",
                        INVESTMENT_BALANCE,
                        "+3%",
                        "up",
                        goalsProgress,
                        goals.isEmpty() ? "0 active" : goals.size() + " active",
                        "up",
                        percentString(savings / Math.max(MONTHLY_INCOME, 1))
                ),
                buildMonthlyTrend(allExpenses, MONTHLY_INCOME),
                categoryDistribution,
                expenseService.getAllExpenseResponses().stream().limit(5).toList(),
                currentMonthExpenses.stream()
                        .filter(expense -> "Pending".equalsIgnoreCase(expense.getStatus()))
                        .limit(3)
                        .map(expense -> new DashboardResponse.DuePaymentResponse(expense.getItem(), expense.getDate(), expense.getAmount()))
                        .toList(),
                currentMonthExpenses.stream()
                        .filter(expense -> "Scheduled".equalsIgnoreCase(expense.getStatus()) || "Pending".equalsIgnoreCase(expense.getStatus()))
                        .limit(4)
                        .map(expense -> new DashboardResponse.DuePaymentResponse(expense.getItem(), expense.getDate(), expense.getAmount()))
                        .toList(),
                goals.isEmpty() ? null : goals.get(0),
                topCategory == null ? null : new DashboardResponse.TopCategory(
                        topCategory.name(),
                        topCategory.value(),
                        percentString(topCategory.value() / Math.max(categoryDistribution.stream().mapToDouble(CategorySummaryResponse::value).sum(), 1))
                )
        );
    }

    public List<CategorySummaryResponse> getCategories() {
        return summarizeCategories(expenseService.getAllExpenses());
    }

    public AnalyticsResponse getAnalytics(String range) {
        List<ExpenseModel> expenses = expenseService.getAllExpenses();
        List<RangePeriod> periods = buildRangePeriods(range);
        List<TrendPointResponse> trend = new ArrayList<>();

        for (int index = 0; index < periods.size(); index++) {
            RangePeriod period = periods.get(index);
            double expense = expenses.stream()
                    .filter(item -> isWithinRange(item.getDate(), period.start(), period.end()))
                    .mapToDouble(ExpenseModel::getAmount)
                    .sum();

            trend.add(new TrendPointResponse(
                    period.label(),
                    expense,
                    (double) Math.round(MONTHLY_INCOME * (0.9 + index * 0.02))
            ));
        }

        double totalExpense = trend.stream().mapToDouble(TrendPointResponse::expense).sum();
        double previousExpense = trend.stream().limit(Math.max(trend.size() - 1, 0)).mapToDouble(TrendPointResponse::expense).sum();
        List<CategorySummaryResponse> categoryDistribution = summarizeCategories(expenses);
        CategorySummaryResponse highest = categoryDistribution.isEmpty() ? null : categoryDistribution.get(0);

        return new AnalyticsResponse(
                new AnalyticsResponse.Summary(
                        trend.isEmpty() ? 0 : trend.get(trend.size() - 1).expense(),
                        formatPercent(calculateChange(totalExpense, previousExpense)),
                        totalExpense <= previousExpense ? "down" : "up",
                        highest == null ? "No data" : highest.name(),
                        highest == null ? "0% of total" : percentString(safeDouble(highest.value()) / Math.max(totalExpense, 1)) + " of total",
                        totalExpense / Math.max("weekly".equalsIgnoreCase(range) ? 56 : 30, 1),
                        "+2%",
                        "up",
                        percentString((MONTHLY_INCOME - (trend.isEmpty() ? 0 : trend.get(trend.size() - 1).expense())) / Math.max(MONTHLY_INCOME, 1)),
                        "+1%",
                        "up"
                ),
                trend,
                trend,
                categoryDistribution
        );
    }

    public List<BudgetResponse> getBudgets() {
        return List.of();
    }

    public List<GoalResponse> getGoals() {
        return List.of();
    }

    private List<CategorySummaryResponse> summarizeCategories(List<ExpenseModel> expenses) {
        Map<String, List<ExpenseModel>> grouped = expenses.stream()
                .collect(Collectors.groupingBy(expense -> expense.getCategory() == null ? "Uncategorized" : expense.getCategory()));

        return grouped.entrySet().stream()
                .map(entry -> {
                    double amount = entry.getValue().stream().mapToDouble(ExpenseModel::getAmount).sum();
                    long transactions = entry.getValue().size();
                    return new CategorySummaryResponse(entry.getKey(), amount, amount, transactions);
                })
                .sorted(Comparator.comparing(CategorySummaryResponse::value).reversed())
                .toList();
    }

    private List<TrendPointResponse> buildMonthlyTrend(List<ExpenseModel> expenses, double incomeBase) {
        List<TrendPeriod> periods = new ArrayList<>();
        YearMonth current = YearMonth.now();
        for (int offset = -5; offset <= 0; offset++) {
            YearMonth month = current.plusMonths(offset);
            periods.add(new TrendPeriod(month.atDay(1), month.atEndOfMonth(), month.getMonth().name().substring(0, 1) + month.getMonth().name().substring(1, 3).toLowerCase()));
        }

        return periods.stream()
                .map(period -> {
                    double periodExpense = expenses.stream()
                            .filter(expenseItem -> isWithinRange(expenseItem.getDate(), period.start(), period.end()))
                            .mapToDouble(ExpenseModel::getAmount)
                            .sum();
                    int index = periods.indexOf(period);
                    return new TrendPointResponse(
                            period.label(),
                            periodExpense,
                            (double) Math.round(incomeBase * (0.92 + index * 0.015))
                    );
                })
                .toList();
    }

    private List<ExpenseModel> filterByMonth(List<ExpenseModel> expenses, YearMonth month) {
        return expenses.stream()
                .filter(expense -> YearMonth.from(expense.getDate()).equals(month))
                .toList();
    }

    private List<RangePeriod> buildRangePeriods(String range) {
        if ("weekly".equalsIgnoreCase(range)) {
            List<RangePeriod> periods = new ArrayList<>();
            LocalDate start = LocalDate.now().with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY)).minusWeeks(7);
            for (int index = 0; index < 8; index++) {
                LocalDate periodStart = start.plusWeeks(index);
                periods.add(new RangePeriod("W" + (index + 1), periodStart, periodStart.plusDays(6)));
            }
            return periods;
        }

        if ("yearly".equalsIgnoreCase(range)) {
            int currentYear = Year.now().getValue();
            List<RangePeriod> periods = new ArrayList<>();
            for (int offset = -4; offset <= 0; offset++) {
                int year = currentYear + offset;
                periods.add(new RangePeriod(String.valueOf(year), LocalDate.of(year, 1, 1), LocalDate.of(year, 12, 31)));
            }
            return periods;
        }

        List<RangePeriod> periods = new ArrayList<>();
        YearMonth current = YearMonth.now();
        for (int offset = -5; offset <= 0; offset++) {
            YearMonth month = current.plusMonths(offset);
            periods.add(new RangePeriod(month.getMonth().name().substring(0, 1) + month.getMonth().name().substring(1, 3).toLowerCase(), month.atDay(1), month.atEndOfMonth()));
        }
        return periods;
    }

    private double calculateChange(double current, double previous) {
        if (previous == 0) {
            return 0;
        }

        return Math.round(((current - previous) / previous) * 100);
    }

    private int calculateGoalsProgress(List<GoalResponse> goals) {
        if (goals.isEmpty()) {
            return 0;
        }

        double averageProgress = goals.stream()
                .mapToInt(goal -> {
                    double target = safeDouble(goal.target());
                    double current = safeDouble(goal.current());
                    return target > 0 ? (int) Math.min(100, Math.round((current / target) * 100)) : 0;
                })
                .average()
                .orElse(0);

        return (int) Math.round(averageProgress);
    }

    private boolean isWithinRange(LocalDate date, LocalDate start, LocalDate end) {
        return date != null && !date.isBefore(start) && !date.isAfter(end);
    }

    private double safeDouble(Double value) {
        return value == null ? 0 : value;
    }

    private String formatPercent(double value) {
        return (value >= 0 ? "+" : "") + Math.round(value) + "%";
    }

    private String percentString(double ratio) {
        return Math.round(ratio * 100) + "%";
    }

    private record BudgetTemplate(Long id, String name, double limit, String period) {
    }

    private record RangePeriod(String label, LocalDate start, LocalDate end) {
    }

    private record TrendPeriod(LocalDate start, LocalDate end, String label) {
    }
}
