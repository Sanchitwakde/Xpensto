package com.sanz.xpensto.dto;

public record CategorySummaryResponse(
        String name,
        Double value,
        Double amount,
        Long transactions
) {
}
