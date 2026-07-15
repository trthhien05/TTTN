package com.rainbowforest.orderservice.config;

import com.rainbowforest.orderservice.domain.Voucher;
import com.rainbowforest.orderservice.repository.VoucherRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Configuration
public class VoucherDataConfig {

    @Bean
    CommandLineRunner initVoucherData(VoucherRepository repository) {
        return args -> {
            // Xóa dữ liệu cũ bị lỗi font (nếu có) và khởi tạo lại
            if (repository.count() > 0) {
                 repository.deleteAll();
            }

            Voucher v1 = new Voucher();
            v1.setCode("KYUBEE10");
            v1.setDescription("Giảm 10% cho tất cả đơn hàng");
            v1.setDiscountType("PERCENTAGE");
            v1.setDiscountValue(new BigDecimal("10"));
            v1.setUsageLimit(100);
            v1.setValidUntil(LocalDateTime.now().plusMonths(1));
            repository.save(v1);

            Voucher v2 = new Voucher();
            v2.setCode("SAVE50K");
            v2.setDescription("Giảm 50.000đ cho đơn hàng từ 300.000đ");
            v2.setDiscountType("FIXED");
            v2.setDiscountValue(new BigDecimal("50000"));
            v2.setMinOrderValue(new BigDecimal("300000"));
            v2.setUsageLimit(50);
            v2.setValidUntil(LocalDateTime.now().plusMonths(1));
            repository.save(v2);

            Voucher v3 = new Voucher();
            v3.setCode("NEWUSER20");
            v3.setDescription("Chào mừng khách hàng mới - Giảm 20%");
            v3.setDiscountType("PERCENTAGE");
            v3.setDiscountValue(new BigDecimal("20"));
            v3.setUsageLimit(1); // Mỗi user 1 lần (logic check user cần thêm ở OrderService)
            v3.setValidUntil(LocalDateTime.now().plusYears(1));
            repository.save(v3);

            Voucher v4 = new Voucher();
            v4.setCode("FLASH100K");
            v4.setDescription("Flash Sale - Giảm 100.000đ cho đơn từ 500.000đ");
            v4.setDiscountType("FIXED");
            v4.setDiscountValue(new BigDecimal("100000"));
            v4.setMinOrderValue(new BigDecimal("500000"));
            v4.setUsageLimit(30);
            v4.setValidUntil(LocalDateTime.now().plusDays(7));
            repository.save(v4);
            
            System.out.println("Voucher data initialized successfully with UTF-8!");
        };
    }
}
