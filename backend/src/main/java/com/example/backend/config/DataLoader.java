package com.example.backend.config;

import com.example.backend.domain.FixedExtension;
import com.example.backend.repository.FixedExtensionRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataLoader implements CommandLineRunner {
    private final FixedExtensionRepository fixedRepo;

    public DataLoader(FixedExtensionRepository fixedRepo) {
        this.fixedRepo = fixedRepo;
    }

    @Override
    public void run(String... args) {
        // 고정 확장자 목록 (default unCheck)
        String[] fixed = {"bat","cmd","com","cpl","exe","scr", "js"};
        for (String e : fixed) {
            if (!fixedRepo.existsById(e)) {
                fixedRepo.save(new FixedExtension(e, false));
            }
        }
    }
}