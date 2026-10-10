package com.sanz.xpensto.dto;

import java.util.List;

public record AnalyticsResponse(
        Summary summary,
        List<TrendPointResponse> trend,
        List<TrendPointResponse> comparison,
        List<CategorySummaryResponse> categoryDistribution
) {
    public record Summary(
            Double monthlySpend,
            String monthlyChange,
            String monthlyTrend,
            String highestCategory,
            String highestCategoryShare,
            Double averageDailySpend,
            String averageChange,
            String averageTrend,
            String savingsRate,
            String savingsChange,
            String savingsTrend
    ) {
    }
}
