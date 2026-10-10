package com.sanz.xpensto.dto;

import java.time.LocalDate;

public record GoalResponse(
        Long id,
        String title,
        String category,
        Double current,
        Double target,
        LocalDate deadline
) {
}
