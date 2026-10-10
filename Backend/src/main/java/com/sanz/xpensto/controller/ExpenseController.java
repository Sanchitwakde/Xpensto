package com.sanz.xpensto.controller;

import com.sanz.xpensto.model.ExpenseModel;
import com.sanz.xpensto.dto.ExpenseRequest;
import com.sanz.xpensto.dto.ExpenseResponse;
import com.sanz.xpensto.service.ExpenseService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

import java.util.List;

@RequiredArgsConstructor
@RestController
@RequestMapping("/api/expenses")
public class ExpenseController {
    private final ExpenseService expenseService;

    @PostMapping
    public ExpenseResponse addExpense(@Valid @RequestBody ExpenseRequest request){
        return expenseService.toResponse(expenseService.addExpense(request));
    }
    @GetMapping
    public List<ExpenseResponse> getAllExpense(){
        return expenseService.getAllExpenseResponses();
    }

    @GetMapping("/{id}")
    public ExpenseResponse getExpenseById(@PathVariable Long id){
        return expenseService.getExpensebyId(id)
                .map(expenseService::toResponse)
                .orElseThrow(() -> new RuntimeException("Expense not found with id: "+id));
    }

    @GetMapping("/user/{userId}")
    public List<ExpenseResponse> getExpenseByUserId(@PathVariable Long userId){
        return expenseService.getExpenseResponsesByUserId(userId);
    }

    @PutMapping("/{id}")
    public ExpenseResponse updateExpense(@PathVariable Long id,@Valid @RequestBody ExpenseRequest request){
        return expenseService.toResponse(expenseService.updateExpense(id, request));
    }

    @DeleteMapping("/{id}")
    public void deleteExpenseById(@PathVariable Long id){
        expenseService.deleteExpense(id);
    }






}
