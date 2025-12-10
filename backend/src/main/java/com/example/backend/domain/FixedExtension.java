package com.example.backend.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;

@Entity
public class FixedExtension {
    @Id
    private String ext; // 확장자 소문자 (예: "exe")

    private boolean blocked;

    public FixedExtension() {}
    public FixedExtension(String ext, boolean blocked) {
        this.ext = ext.toLowerCase();
        this.blocked = blocked;
    }
    public String getExt() { return ext; }
    public void setExt(String ext) { this.ext = ext.toLowerCase(); }
    public boolean isBlocked() { return blocked; }
    public void setBlocked(boolean blocked) { this.blocked = blocked; }
}