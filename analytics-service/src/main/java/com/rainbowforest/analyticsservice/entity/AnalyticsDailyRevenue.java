package com.rainbowforest.analyticsservice.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "analytics_daily_revenue")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class AnalyticsDailyRevenue {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "report_date", nullable = false)
    private LocalDate reportDate;

    @Column(name = "seller_id")
    private Long sellerId;

    @Column(name = "gross_revenue")
    private BigDecimal grossRevenue;

    @Column(name = "net_revenue")
    private BigDecimal netRevenue;

    @Column(name = "order_count")
    private int orderCount;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();
}
