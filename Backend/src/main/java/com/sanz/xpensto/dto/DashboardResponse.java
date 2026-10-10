package com.sanz.xpensto.dto;

import java.time.LocalDate;
import java.util.List;

public record DashboardResponse(
        Summary summary,
        List<TrendPointResponse> monthlyTrend,
        List<CategorySummaryResponse> categoryDistribution,
        List<ExpenseResponse> recentTransactions,
        List<DuePaymentResponse> recentBills,
        List<DuePaymentResponse> upcomingPayments,
        GoalResponse goal,
        TopCategory topCategory
) {
    public record Summary(
            Double balance,
            String balanceChange,
            String balanceTrend,
            Double expenses,
            String expenseChange,
            String expenseTrend,
            Double income,
            String incomeChange,
            String incomeTrend,
            Double savings,
            String savingsChange,
            String savingsTrend,
            Double budgetRemaining,
            String budgetChange,
            String budgetTrend,
            Double investments,
            String investmentChange,
            String investmentTrend,
            Integer goalsProgress,
            String goalsChange,
            String goalsTrend,
            String savingsRate
    ) {
    }

    public record TopCategory(
            String name,
            Double amount,
            String share
    ) {
    }

    public record DuePaymentResponse(
            String title,
            LocalDate dueDate,
            Double amount
    ) {
    }
}
