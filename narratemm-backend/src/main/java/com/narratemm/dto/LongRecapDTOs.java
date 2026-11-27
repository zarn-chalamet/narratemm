package com.narratemm.dto;

import lombok.*;
import com.narratemm.dto.ExportDTOs.ExportSettings;

public class LongRecapDTOs {
    @Data @NoArgsConstructor @AllArgsConstructor
    public static class StartRequest {
        private String jobId; // client uuid, optional
        private String videoUrl; // Dailymotion / YouTube / direct
        private String scriptStyle = "dramatic";
        private String language = "myanmar";
        private String voiceName = "ECHO"; // ECHO=Thiha male for myanmar
        private Double speed = 1.0;
        private ExportSettings settings;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class ProgressUpdate {
        private String jobId;
        private int percentage;
        private String stepTitle;
        private String subDetail;
        private String status; // processing, done, error
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class JobStatus {
        private String jobId;
        private String status;
        private int progress;
        private String error;
    }
}