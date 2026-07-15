package com.rainbowforest.userservice.repository;

import com.rainbowforest.userservice.entity.User;
import org.springframework.data.jpa.domain.Specification;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Join;
import java.util.ArrayList;
import java.util.List;

public class UserSpecification {

    public static Specification<User> getFilterSpecification(
            String userName,
            Integer active,
            String roleName) {

        return (root, query, criteriaBuilder) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (userName != null && !userName.trim().isEmpty()) {
                predicates.add(criteriaBuilder.like(
                        criteriaBuilder.lower(root.get("userName")),
                        "%" + userName.toLowerCase() + "%"));
            }

            if (active != null) {
                predicates.add(criteriaBuilder.equal(root.get("active"), active));
            }

            if (roleName != null && !roleName.trim().isEmpty()) {
                Join<Object, Object> roleJoin = root.join("role");
                predicates.add(criteriaBuilder.equal(roleJoin.get("roleName"), roleName));
            }

            return criteriaBuilder.and(predicates.toArray(new Predicate[0]));
        };
    }
}
