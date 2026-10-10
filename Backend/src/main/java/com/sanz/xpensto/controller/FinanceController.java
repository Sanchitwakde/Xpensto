package com.sanz.xpensto.controller;

import com.sanz.xpensto.dto.AnalyticsResponse;
import com.sanz.xpensto.dto.BudgetResponse;
import com.sanz.xpensto.dto.CategorySummaryResponse;
import com.sanz.xpensto.dto.DashboardResponse;
import com.sanz.xpensto.dto.GoalResponse;
import com.sanz.xpensto.service.FinanceService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api")
public class FinanceController {
    private final FinanceService financeService;

    @GetMapping("/dashboard")
    public DashboardResponse getDashboard() {
        return financeService.getDashboard();
    }

    @GetMapping("/categories/summary")
    public List<CategorySummaryResponse> getCategories() {
        return financeService.getCategories();
    }

    @GetMapping("/analytics")
    public AnalyticsResponse getAnalytics(@RequestParam(defaultValue = "monthly") String range) {
        return financeService.getAnalytics(range);
    }

    @GetMapping("/budgets")
    public List<BudgetResponse> getBudgets() {
        return financeService.getBudgets();
    }

    @GetMapping("/goals")
    public List<GoalResponse> getGoals() {
        return financeService.getGoals();
    }
}
