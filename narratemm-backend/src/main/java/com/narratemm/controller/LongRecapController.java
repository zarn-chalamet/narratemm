package com.narratemm.controller;

import com.narratemm.service.LongRecapService;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.File;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Map;

@RestController
@RequestMapping("/api/long")
@CrossOrigin(origins = "*")
public class LongRecapController {

    private final LongRecapService longRecapService;

    public LongRecapController(LongRecapService longRecapService) {
        this.longRecapService = longRecapService;
    }

    @PostMapping("/start")
    public ResponseEntity<?> startJob(@RequestBody LongRecapService.LongRecapRequest request) {
        if (request.videoUrl == null || request.videoUrl.isBlank()) {
            return ResponseEntity.badRequest().body("Video URL is required");
        }
        String jobId = longRecapService.startRecapJob(request);
        return ResponseEntity.ok(Map.of("jobId", jobId, "status", "PROCESSING"));
    }

    @GetMapping("/status/{jobId}")
    public ResponseEntity<?> getJobStatus(@PathVariable String jobId) {
        LongRecapService.LongRecapJob job = longRecapService.getJob(jobId);
        if (job == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(job);
    }

    @GetMapping("/download/{jobId}/{filename}")
    public ResponseEntity<Resource> downloadVideo(@PathVariable String jobId, @PathVariable String filename) {
        Path path = Paths.get("exports", "long_jobs", jobId, filename);
        File file = path.toFile();
        if (!file.exists()) {
            return ResponseEntity.notFound().build();
        }

        Resource resource = new FileSystemResource(file);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType("video/mp4"))
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .body(resource);
    }
}