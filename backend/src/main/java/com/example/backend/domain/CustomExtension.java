package com.example.backend.domain;

import jakarta.persistence.*;

@Entity
public class CustomExtension {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(length = 20, nullable = false, unique = true)
    private String ext; // 저장 시 소문자

    public CustomExtension() {}
    public CustomExtension(String ext) { this.ext = ext.toLowerCase(); }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getExt() { return ext; }
    public void setExt(String ext) { this.ext = ext.toLowerCase(); }
}