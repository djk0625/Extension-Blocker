package com.example.backend.repository;

import com.example.backend.domain.CustomExtension;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CustomExtensionRepository extends JpaRepository<CustomExtension, Long> {
    Optional<CustomExtension> findByExt(String ext);
    boolean existsByExt(String ext);
    long count();
}