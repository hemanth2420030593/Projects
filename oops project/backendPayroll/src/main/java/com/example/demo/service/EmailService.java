package com.example.demo.service;

import java.text.NumberFormat;
import java.time.Month;
import java.util.Locale;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.lang.NonNull;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import com.example.demo.model.Employee;
import com.example.demo.model.PayrollRecord;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.from:}")
    private String configuredFrom;

    @Value("${spring.mail.username:}")
    private String mailUsername;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendPayrollEmail(@NonNull Employee employee, @NonNull PayrollRecord record) {
        String to = employee.getEmail();
        if (to == null || to.isBlank()) {
            return; // No email to send to
        }

        String from = (configuredFrom != null && !configuredFrom.isBlank())
            ? configuredFrom
            : (mailUsername != null && !mailUsername.isBlank() ? mailUsername : "noreply@example.com");

        String monthName = Month.of(record.getMonth()).name().substring(0, 1)
            + Month.of(record.getMonth()).name().substring(1).toLowerCase();

        String subject = "Your Payroll for " + monthName + " " + record.getYear();

        NumberFormat currency = NumberFormat.getCurrencyInstance(new Locale("en", "IN"));

        StringBuilder body = new StringBuilder();
        body.append("Hello ").append(employee.getFirstName()).append(" ").append(employee.getLastName()).append(",\n\n");
        body.append("Your salary has been processed. Here are the details:\n");
        body.append("- Employee Code: ").append(employee.getEmployeeCode()).append("\n");
        body.append("- Period: ").append(monthName).append(" ").append(record.getYear()).append("\n");
        body.append("- Basic Salary: ").append(currency.format(record.getBasicSalary())).append("\n");
        body.append("- Allowances: ").append(currency.format(record.getAllowances())).append("\n");
        body.append("- Deductions: ").append(currency.format(record.getDeductions())).append("\n");
        body.append("- Net Pay: ").append(currency.format(record.getNetSalary())).append("\n");
        if (record.getPayDate() != null) {
            body.append("- Pay Date: ").append(record.getPayDate()).append("\n");
        }
        body.append("\nIf you have any questions, please contact HR.\n\n");
        body.append("Regards,\nPayroll Team");

        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(from);
        message.setTo(to);
        message.setSubject(subject);
        message.setText(body.toString());

        try {
            System.out.println("[MAIL] Sending payroll email: from=" + from + ", to=" + to + ", subject=" + subject);
            mailSender.send(message);
            System.out.println("[MAIL] Payroll email sent successfully to " + to);
        } catch (Exception e) {
            System.err.println("[MAIL] Failed to send payroll email to " + to + ": " + e.getMessage());
        }
    }
}


