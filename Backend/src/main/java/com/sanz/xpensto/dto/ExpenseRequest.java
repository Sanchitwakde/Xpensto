package com.sanz.xpensto.dto;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

@Getter
@Setter
public class ExpenseRequest{
    private String title;
    @NotNull(message = "Amount is required")
    @DecimalMin(value = "0.01", message = "Amount must be greater than zero")
    private Double amount;
    private String item;
    @NotBlank(message = "Category is required")
    private String category;
    private String paymentMethod;
    @NotNull(message = "Date is required")
    private LocalDate date;
    private String description;
    private String status;
    private Long userId;
}
