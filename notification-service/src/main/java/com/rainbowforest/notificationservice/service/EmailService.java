package com.rainbowforest.notificationservice.service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

import java.util.Map;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    @Autowired
    private TemplateEngine templateEngine;

    public void sendPaymentSuccessEmail(String to, String orderId, Double amount) throws MessagingException {
        Context context = new Context();
        context.setVariable("orderId", orderId);
        context.setVariable("amount", amount);
        
        String htmlContent = templateEngine.process("payment-success", context);

        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

        helper.setFrom("Kyubee Shop <doanvanhieu379@gmail.com>");
        helper.setTo(to);
        helper.setSubject("Xác nhận thanh toán thành công - Đơn hàng #" + orderId);
        helper.setText(htmlContent, true);

        mailSender.send(message);
    }
}
