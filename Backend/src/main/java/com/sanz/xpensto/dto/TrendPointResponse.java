package com.sanz.xpensto.dto;

public record TrendPointResponse(
        String label,
        Double expense,
        Double income
) {
}
