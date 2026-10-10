package com.sanz.xpensto.service;

import com.sanz.xpensto.model.ExpenseModel;
import com.sanz.xpensto.model.UserModel;
import com.sanz.xpensto.dto.ExpenseRequest;
import com.sanz.xpensto.dto.ExpenseResponse;
import com.sanz.xpensto.repository.ExpenseRepo;
import com.sanz.xpensto.repository.UserRepo;
import org.springframework.stereotype.Service;
import org.springframework.data.domain.Sort;

import java.util.Optional;
import java.util.List;

@Service
public class ExpenseService {
        private final ExpenseRepo expenseRepository;
        private final UserRepo userRepo;

        public ExpenseService(ExpenseRepo expenseRepository, UserRepo userRepo){
            this.expenseRepository = expenseRepository;
            this.userRepo = userRepo;
        }

        public ExpenseModel addExpense(ExpenseRequest request){
            UserModel user = resolveUser(request.getUserId());
            ExpenseModel expense = new ExpenseModel();
            expense.setAmount(request.getAmount());
            expense.setCategory(request.getCategory());
            expense.setItem(resolveTitle(request));
            expense.setPaymentMethod(resolvePaymentMethod(request.getPaymentMethod()));
            expense.setDescription(request.getDescription());
            expense.setStatus(resolveStatus(request.getStatus()));
            expense.setDate(request.getDate());
            expense.setUser(user);

            return expenseRepository.save(expense);
        }
        public List<ExpenseModel> getAllExpenses(){
            return expenseRepository.findAll(Sort.by(Sort.Direction.DESC, "date"));
        }
        public List<ExpenseModel> getExpenseByUserId(Long uid){
            return expenseRepository.findByUserIdOrderByDateDesc(uid);
        }
        public Optional<ExpenseModel> getExpensebyId(Long id){
            return expenseRepository.findById(id);
        }

        public ExpenseModel updateExpense(Long id, ExpenseRequest request) {
            ExpenseModel expense = expenseRepository.findById(id)
                    .orElseThrow(()-> new RuntimeException("Expense not found"+ id));
            UserModel user = resolveUser(request.getUserId());

                expense.setAmount(request.getAmount());
                expense.setItem(resolveTitle(request));
                expense.setCategory(request.getCategory());
                expense.setPaymentMethod(resolvePaymentMethod(request.getPaymentMethod()));
                expense.setDescription(request.getDescription());
                expense.setStatus(resolveStatus(request.getStatus()));
                expense.setDate(request.getDate());
                expense.setUser(user);

                return expenseRepository.save(expense);
            }
        public void deleteExpense(Long id){
            if(!expenseRepository.existsById(id)){
                throw new RuntimeException("Expense not found with id:" +id);
            }
            expenseRepository.deleteById(id);
        }

        public List<ExpenseResponse> getAllExpenseResponses() {
            return getAllExpenses().stream().map(this::toResponse).toList();
        }

        public List<ExpenseResponse> getExpenseResponsesByUserId(Long userId) {
            return getExpenseByUserId(userId).stream().map(this::toResponse).toList();
        }

        public ExpenseResponse toResponse(ExpenseModel expense) {
            return new ExpenseResponse(
                    expense.getId(),
                    expense.getItem(),
                    expense.getAmount(),
                    expense.getCategory(),
                    expense.getPaymentMethod(),
                    expense.getDate(),
                    expense.getDescription(),
                    expense.getStatus(),
                    expense.getUser() != null ? expense.getUser().getId() : null
            );
        }

        private UserModel resolveUser(Long userId) {
            if (userId != null) {
                return userRepo.findById(userId)
                        .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
            }

            throw new IllegalArgumentException("userId is required until authenticated user context is enabled");
        }

        private String resolveTitle(ExpenseRequest request) {
            if (request.getTitle() != null && !request.getTitle().isBlank()) {
                return request.getTitle();
            }

            if (request.getItem() != null && !request.getItem().isBlank()) {
                return request.getItem();
            }

            return "Untitled expense";
        }

        private String resolvePaymentMethod(String paymentMethod) {
            return paymentMethod == null || paymentMethod.isBlank() ? "UPI" : paymentMethod;
        }

        private String resolveStatus(String status) {
            return status == null || status.isBlank() ? "Paid" : status;
        }
    }







