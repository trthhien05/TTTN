package com.rainbowforest.orderservice.service;

import com.rainbowforest.orderservice.domain.Voucher;
import com.rainbowforest.orderservice.repository.VoucherRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class VoucherService {

    @Autowired
    private VoucherRepository voucherRepository;

    public List<Voucher> getAllVouchers() {
        return voucherRepository.findAll();
    }

    public Optional<Voucher> getByCode(String code) {
        return voucherRepository.findByCodeIgnoreCase(code);
    }

    public Voucher saveVoucher(Voucher voucher) {
        if (voucher.getCode() != null) {
            voucher.setCode(voucher.getCode().toUpperCase().trim());
        }
        return voucherRepository.save(voucher);
    }

    public void deleteVoucher(Long id) {
        if (id != null) {
            voucherRepository.deleteById(id);
        }
    }

    /**
     * Validate và tính số tiền giảm giá.
     * @return số tiền được giảm, hoặc ném RuntimeException nếu mã không hợp lệ
     */
    public BigDecimal applyVoucher(String code, BigDecimal orderSubtotal) {
        Voucher voucher = voucherRepository.findByCodeIgnoreCase(code)
                .orElseThrow(() -> new RuntimeException("Mã giảm giá không tồn tại."));

        if (!voucher.isActive()) {
            throw new RuntimeException("Mã giảm giá đã bị vô hiệu hóa.");
        }

        LocalDateTime now = LocalDateTime.now();
        if (voucher.getValidFrom() != null && now.isBefore(voucher.getValidFrom())) {
            throw new RuntimeException("Mã giảm giá chưa có hiệu lực.");
        }
        if (voucher.getValidUntil() != null && now.isAfter(voucher.getValidUntil())) {
            throw new RuntimeException("Mã giảm giá đã hết hạn.");
        }

        if (voucher.getUsageLimit() != null && voucher.getUsedCount() >= voucher.getUsageLimit()) {
            throw new RuntimeException("Mã giảm giá đã đạt giới hạn sử dụng.");
        }

        if (voucher.getMinOrderValue() != null && orderSubtotal.compareTo(voucher.getMinOrderValue()) < 0) {
            throw new RuntimeException(
                "Đơn hàng tối thiểu " + voucher.getMinOrderValue() + "đ để áp dụng mã này.");
        }

        BigDecimal discount;
        if ("PERCENTAGE".equalsIgnoreCase(voucher.getDiscountType())) {
            discount = orderSubtotal
                    .multiply(voucher.getDiscountValue())
                    .divide(BigDecimal.valueOf(100), 0, RoundingMode.HALF_UP);
        } else {
            discount = voucher.getDiscountValue().min(orderSubtotal);
        }

        // Tăng số lần đã dùng
        voucher.setUsedCount(voucher.getUsedCount() + 1);
        voucherRepository.save(voucher);

        return discount;
    }
}
