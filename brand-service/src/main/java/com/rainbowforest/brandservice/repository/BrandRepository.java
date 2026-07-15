package com.rainbowforest.brandservice.repository;

import com.rainbowforest.brandservice.entity.Brand;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BrandRepository extends JpaRepository<Brand, Long> {
    List<Brand> findAllByIsDeletedFalse();

    @Modifying
    @Query("UPDATE Brand b SET b.isDeleted = true WHERE b.id IN :ids")
    void bulkSoftDelete(@Param("ids") List<Long> ids);

    @Modifying
    @Query("UPDATE Brand b SET b.status = :status WHERE b.id IN :ids")
    void bulkUpdateStatus(@Param("ids") List<Long> ids, @Param("status") String status);
}
