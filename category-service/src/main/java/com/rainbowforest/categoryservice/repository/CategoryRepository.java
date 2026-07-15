package com.rainbowforest.categoryservice.repository;

import com.rainbowforest.categoryservice.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {
    List<Category> findAllByIsDeletedFalseOrderBySortIndexAsc();

    @Modifying
    @Query("UPDATE Category c SET c.isDeleted = true WHERE c.id IN :ids")
    void bulkSoftDelete(@Param("ids") List<Long> ids);

    @Modifying
    @Query("UPDATE Category c SET c.status = :status WHERE c.id IN :ids")
    void bulkUpdateStatus(@Param("ids") List<Long> ids, @Param("status") String status);
}
