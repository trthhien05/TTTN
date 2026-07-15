package com.rainbowforest.shippingservice.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "shipping_methods")
public class ShippingMethod {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private String name; // GHTK, GHN, Viettel Post
    private BigDecimal baseFee;
    private boolean active = true;

    public ShippingMethod() {}

    public ShippingMethod(String name, BigDecimal baseFee) {
        this.name = name;
        this.baseFee = baseFee;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public BigDecimal getBaseFee() { return baseFee; }
    public void setBaseFee(BigDecimal baseFee) { this.baseFee = baseFee; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}
