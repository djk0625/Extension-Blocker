package com.example.backend.controller;

import com.example.backend.domain.CustomExtension;
import com.example.backend.domain.FixedExtension;
import com.example.backend.repository.CustomExtensionRepository;
import com.example.backend.repository.FixedExtensionRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.multipart.MultipartFile;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/extensions")
@CrossOrigin(origins = "*")
public class ExtensionController {

    private final FixedExtensionRepository fixedRepo;
    private final CustomExtensionRepository customRepo;
    private static final int MAX_CUSTOM = 200;
    private static final int MAX_CUSTOM_LENGTH = 20;

    public ExtensionController(FixedExtensionRepository fixedRepo, CustomExtensionRepository customRepo) {
        this.fixedRepo = fixedRepo;
        this.customRepo = customRepo;
    }

    @GetMapping("/fixed")
    public List<FixedExtension> getFixed() {
        return fixedRepo.findAll().stream()
                .sorted(Comparator.comparing(FixedExtension::getExt))
                .collect(Collectors.toList());
    }

    @PutMapping("/fixed/{ext}")
    public ResponseEntity<?> setFixedBlocked(@PathVariable String ext, @RequestParam boolean blocked) {
        String key = ext.toLowerCase();
        Optional<FixedExtension> opt = fixedRepo.findById(key);
        if (opt.isPresent()) {
            FixedExtension fe = opt.get();
            fe.setBlocked(blocked);
            fixedRepo.save(fe);
            return ResponseEntity.ok(fe);
        } else {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "fixed ext not found");
        }
    }

    @GetMapping("/custom")
    public List<CustomExtension> getCustom() {
        return customRepo.findAll().stream()
                .sorted(Comparator.comparing(CustomExtension::getExt))
                .collect(Collectors.toList());
    }

    @PostMapping("/custom")
    public ResponseEntity<?> addCustom(@RequestBody Map<String, String> body) {
        String raw = body.get("ext");
        if (raw == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "ext required");
        }
        String ext = raw.trim().toLowerCase();

        if (ext.length() == 0 || ext.length() > MAX_CUSTOM_LENGTH) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "length must be 1..20");
        }
        // 단순 유효성: 알파벳/숫자/하이/언더스코어만 허용
        if (!ext.matches("^[a-z0-9._-]+$")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "invalid characters");
        }
        if (customRepo.existsByExt(ext)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "duplicate");
        }
        if (customRepo.count() >= MAX_CUSTOM) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "custom limit exceeded");
        }
        // 또한 고정 확장자와 중복이면 거부
        if (fixedRepo.existsById(ext)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "conflicts with fixed extension");
        }

        CustomExtension created = new CustomExtension(ext);
        customRepo.save(created);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @DeleteMapping("/custom/{id}")
    public ResponseEntity<?> deleteCustom(@PathVariable Long id) {
        if (!customRepo.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "not found");
        }
        customRepo.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    // 파일 업로드 차단 기능
    @PostMapping("/upload")
    public ResponseEntity<?> uploadFile(@RequestParam("file") MultipartFile file) {
        // 파일명 검증
        String filename = file.getOriginalFilename();
        if (filename == null || filename.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "파일명이 없습니다"));
        }

        // 확장자 추출
        String ext = null;
        int lastDotIndex = filename.lastIndexOf(".");
        if (lastDotIndex > 0 && lastDotIndex < filename.length() - 1) {
            ext = filename.substring(lastDotIndex + 1).toLowerCase();
        } else {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "파일명에 확장자가 없습니다"));
        }

        // 고정 확장자 차단 체크
        Optional<FixedExtension> fixedOpt = fixedRepo.findById(ext);
        if (fixedOpt.isPresent() && fixedOpt.get().isBlocked()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("error", "차단된 확장자입니다: " + ext));
        }

        // 커스텀 확장자 차단 체크
        if (customRepo.existsByExt(ext)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("error", "차단된 확장자입니다: " + ext));
        }

        return ResponseEntity.ok(Map.of(
                "message", "파일 업로드 성공",
                "filename", filename,
                "extension", ext,
                "size", file.getSize()
        ));
    }

    // 확장자 차단 여부 확인 API
    @GetMapping("/check/{ext}")
    public ResponseEntity<?> checkExtension(@PathVariable String ext) {
        String key = ext.toLowerCase();

        // 고정 확장자 체크
        Optional<FixedExtension> fixedOpt = fixedRepo.findById(key);
        if (fixedOpt.isPresent() && fixedOpt.get().isBlocked()) {
            return ResponseEntity.ok(Map.of(
                    "blocked", true,
                    "type", "fixed",
                    "extension", key
            ));
        }

        // 커스텀 확장자 체크
        if (customRepo.existsByExt(key)) {
            return ResponseEntity.ok(Map.of(
                    "blocked", true,
                    "type", "custom",
                    "extension", key
            ));
        }

        return ResponseEntity.ok(Map.of(
                "blocked", false,
                "extension", key
        ));
    }
}