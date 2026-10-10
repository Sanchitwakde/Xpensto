package com.sanz.xpensto.dto;

import java.time.LocalDate;

public record ExpenseResponse(
        Long id,
        String title,
        Double amount,
        String category,
        String paymentMethod,
        LocalDate date,
        String description,
        String status,
        Long userId
) {
}
