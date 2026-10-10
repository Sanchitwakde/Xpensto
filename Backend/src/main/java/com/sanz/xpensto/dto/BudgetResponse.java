package com.sanz.xpensto.dto;

public record BudgetResponse(
        Long id,
        String name,
        Double limit,
        String period,
        Double spent,
        Double remaining,
        Integer progress
) {
}
