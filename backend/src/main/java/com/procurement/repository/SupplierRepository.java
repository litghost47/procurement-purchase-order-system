package com.procurement.repository;

import com.procurement.entity.Supplier;
import com.procurement.entity.SupplierStatus;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface SupplierRepository extends JpaRepository<Supplier, Long> {

    boolean existsBySupplierCodeIgnoreCase(String supplierCode);

    boolean existsBySupplierCodeIgnoreCaseAndSupplierIdNot(String supplierCode, Long supplierId);

    @Query("""
            select s from Supplier s
            where (:status is null or s.status = :status)
              and (lower(s.supplierCode) like :search
                or lower(s.companyName) like :search
                or lower(s.contactPerson) like :search
                or lower(s.city) like :search)
            order by s.companyName
            """)
    List<Supplier> search(@Param("search") String search, @Param("status") SupplierStatus status);
}
