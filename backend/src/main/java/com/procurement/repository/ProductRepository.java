package com.procurement.repository;

import com.procurement.entity.Product;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ProductRepository extends JpaRepository<Product, Long> {

    boolean existsBySkuIgnoreCase(String sku);

    boolean existsBySkuIgnoreCaseAndProductIdNot(String sku, Long productId);

    @Query("""
            select p from Product p
            where (:active is null or p.active = :active)
              and (lower(p.sku) like :search or lower(p.productName) like :search)
            order by p.productName
            """)
    List<Product> search(@Param("search") String search, @Param("active") Boolean active);
}
