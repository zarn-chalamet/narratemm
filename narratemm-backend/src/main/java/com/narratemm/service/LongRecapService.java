package com.narratemm.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;

import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.time.Duration;
import java.util.*;
import java.util.concurrent.*;
import java.util.function.Consumer;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class LongRecapService {

    private static final Logger log = LoggerFactory.getLogger(LongRecapService.class);

    private static final double MIN_BLOCK_SEC = 20.0;   // close a block here if a sentence ends
    private static final double MAX_BLOCK_SEC = 35.0;   // close a block here regardless
    private static final double MIN_LAST_BLOCK_SEC = 8.0;
    private static final double MAX_TEMPO = 1.2;        // above this, rewrite the narration shorter
    private static final int MAX_REWRITES = 2;
    private static final int BATCH_SIZE = 8;
    private static final Duration HTTP_TIMEOUT = Duration.ofMinutes(5);
    private static final Pattern FFMPEG_TIME = Pattern.compile("time=(\\d+):(\\d+):(\\d+\\.?\\d*)");

    // Starting guess only. Each job re-measures it from the real TTS audio.
    @Value("${app.tts.chars-per-sec:6.0}")
    private double initialCharsPerSec;

    @Value("${app.api.gemini-key:}")
    private String geminiApiKey;

    @Value("${app.api.gemini-model:gemini-3.8-flash}")
    private String geminiModel;

    @Value("${app.api.groq-key:}")
    private String groqApiKey;

    @Value("${app.api.groq-chat-model:openai/gpt-oss-120b}")
    private String groqChatModel;

    private final WebClient webClient = WebClient.builder()
            .codecs(c -> c.defaultCodecs().maxInMemorySize(50 * 1024 * 1024))
            .build();
    private final ObjectMapper mapper = new ObjectMapper();
    private final ExecutorService executor = Executors.newFixedThreadPool(2);

    // In-memory thread-safe store for job statuses (survives page reloads, not server restarts)
    private final Map<String, LongRecapJob> jobs = new ConcurrentHashMap<>();

    public static class LongRecapJob {
        public volatile String jobId;
        public volatile String status; // PENDING, PROCESSING, COMPLETED, FAILED
        public volatile int progress;
        public volatile String stage;
        public volatile String message;
        public volatile String outputVideoUrl;
        public volatile String error;
        public long startedAt = System.currentTimeMillis();
    }

    public static class LongRecapRequest {
        public String videoUrl;
        public String voice = "my-MM-ThihaNeural";
        public String fontFamily = "Padauk";
        public int fontSize = 36;
        public String primaryColor = "#FFFFFF";
        public String outlineColor = "#000000";
        public String position = "bottom"; // bottom, center, top
        public boolean hasBackground = true;
    }

    private record Segment(double start, double end, String text) {}

    /** A slot on the video timeline. speechSec = how much of it had original speech. */
    private record Block(int id, double start, double end, double speechSec, String source) {
        double window() { return end - start; }
    }

    /** The fitted narration for one block. */
    private record Narration(Block block, String text, Path audio, double spokenSec) {}

    public LongRecapJob getJob(String jobId) {
        return jobs.get(jobId);
    }

    public String startRecapJob(LongRecapRequest req) {
        String jobId = UUID.randomUUID().toString();
        LongRecapJob job = new LongRecapJob();
        job.jobId = jobId;
        job.status = "PROCESSING";
        job.progress = 5;
        job.stage = "INITIALIZING";
        job.message = "Initializing job resources...";
        jobs.put(jobId, job);

        executor.submit(() -> executePipeline(jobId, req));
        return jobId;
    }

    private void updateProgress(String jobId, int progress, String stage, String message) {
        LongRecapJob job = jobs.get(jobId);
        if (job != null) {
            job.progress = progress;
            job.stage = stage;
            job.message = message;
            log.info("[Job {}] ({}%) [{}]: {}", jobId, progress, stage, message);
        }
    }

    private void executePipeline(String jobId, LongRecapRequest req) {
        try {
            Path jobDir = Paths.get("exports", "long_jobs", jobId);
            Files.createDirectories(jobDir);

            // STAGE 1: Download
            updateProgress(jobId, 8, "DOWNLOADING", "Downloading video stream with yt-dlp...");
            Path videoPath = jobDir.resolve("original_video.mp4");
            downloadVideo(req.videoUrl, videoPath);

            double videoDuration = probeDuration(videoPath);
            log.info("Original video duration: {} seconds", videoDuration);
            updateProgress(jobId, 15, "DOWNLOADED", "Video downloaded successfully (" + (int) (videoDuration / 60) + " mins).");

            // STAGE 2: Transcribe with timestamps
            updateProgress(jobId, 18, "EXTRACTING_AUDIO", "Extracting audio tracks...");
            Path audioPath = jobDir.resolve("audio.mp3");
            extractAudio(videoPath, audioPath);

            updateProgress(jobId, 22, "TRANSCRIBING", "Transcribing with timestamps (Groq Whisper)...");
            List<Segment> segments = transcribeAudio(audioPath, jobDir);
            List<Block> blocks = buildBlocks(segments, videoDuration);
            saveBlocks(blocks, jobDir.resolve("blocks.txt"));
            updateProgress(jobId, 30, "TRANSCRIBED", "Transcription complete (" + blocks.size() + " timeline blocks).");

            // STAGE 3 + 4: Script and voice, block by block
            updateProgress(jobId, 33, "SCRIPTWRITING", "Writing and voicing the Myanmar recap...");
            List<Narration> narrations = narrateBlocks(jobId, blocks, req.voice, jobDir);

            StringBuilder script = new StringBuilder();
            for (Narration n : narrations) script.append(n.text()).append('\n');
            Files.writeString(jobDir.resolve("recap_script.txt"), script.toString().trim(), StandardCharsets.UTF_8);

            Path voicePath = jobDir.resolve("synced_voice.wav");
            concatAudio(narrations, jobDir, voicePath);
            log.info("Voice track {}s, video {}s", probeDuration(voicePath), videoDuration);

            // STAGE 5: Subtitles and final render
            updateProgress(jobId, 68, "CREATING_SUBTITLES", "Building Myanmar Unicode styled subtitles (.ass)...");
            Path assPath = jobDir.resolve("subtitles.ass");
            generateAssSubtitles(narrations, assPath, req);

            updateProgress(jobId, 70, "BURNING_VIDEO", "Encoding video with subtitles & voiceover (this takes the longest)...");
            Path finalOutputPath = jobDir.resolve("final_recap.mp4");
            burnSubtitlesAndMixAudio(videoPath, voicePath, assPath, finalOutputPath, videoDuration, jobId);

            // STAGE 6: Done
            LongRecapJob job = jobs.get(jobId);
            job.outputVideoUrl = "/api/long/download/" + jobId + "/final_recap.mp4";
            updateProgress(jobId, 100, "COMPLETED", "Video recap is ready for download!");
            job.status = "COMPLETED";

        } catch (Exception e) {
            log.error("Pipeline failed for job {}", jobId, e);
            LongRecapJob job = jobs.get(jobId);
            if (job != null) {
                job.error = e.getMessage() != null ? e.getMessage() : e.toString();
                job.message = "Process failed: " + job.error;
                job.status = "FAILED";
            }
        }
    }

    // ───────────────────────── Download & transcription ─────────────────────────

    private void downloadVideo(String url, Path outputPath) throws Exception {
        if (url == null || !(url.startsWith("http://") || url.startsWith("https://"))) {
            throw new IllegalArgumentException("videoUrl must start with http:// or https://");
        }
        run(List.of(
                findExecutable("tools/yt-dlp.exe", "yt-dlp"),
                "-f", "mp4/best[ext=mp4]/best",
                "--no-playlist",
                "-o", abs(outputPath),
                "--", url), null);
        if (!Files.exists(outputPath)) {
            throw new RuntimeException("yt-dlp did not produce a video for URL: " + url);
        }
    }

    private void extractAudio(Path videoPath, Path audioPath) throws Exception {
        run(List.of(ffmpeg(), "-y", "-i", abs(videoPath),
                "-vn", "-ac", "1", "-ar", "16000",
                "-c:a", "libmp3lame", "-b:a", "64k",
                abs(audioPath)), null);
    }

    private List<Segment> transcribeAudio(Path audioPath, Path jobDir) throws Exception {
        List<Segment> all = new ArrayList<>();

        if (Files.size(audioPath) < 24L * 1024 * 1024) {
            all.addAll(callGroqWhisper(audioPath, 0));
        } else {
            run(List.of(ffmpeg(), "-y", "-i", abs(audioPath),
                    "-f", "segment", "-segment_time", "600", "-c", "copy",
                    abs(jobDir.resolve("chunk_%03d.mp3"))), null);

            File[] chunks = jobDir.toFile().listFiles((d, n) -> n.startsWith("chunk_") && n.endsWith(".mp3"));
            if (chunks == null || chunks.length == 0) throw new RuntimeException("Audio chunking produced no files");
            Arrays.sort(chunks, Comparator.comparing(File::getName));

            double offset = 0;
            for (File chunk : chunks) {
                all.addAll(callGroqWhisper(chunk.toPath(), offset));
                offset += probeDuration(chunk.toPath());
            }
        }

        if (all.isEmpty()) throw new RuntimeException("No speech found in the video");
        return all;
    }

    private List<Segment> callGroqWhisper(Path file, double offset) throws Exception {
        return withRetry("Whisper", () -> {
            LinkedMultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
            body.add("file", new FileSystemResource(file.toFile()));
            body.add("model", "whisper-large-v3");
            body.add("response_format", "verbose_json");
            body.add("timestamp_granularities[]", "segment");

            Map<?, ?> res = webClient.post()
                    .uri("https://api.groq.com/openai/v1/audio/transcriptions")
                    .header("Authorization", "Bearer " + groqApiKey.trim())
                    .bodyValue(body)
                    .retrieve()
                    .bodyToMono(Map.class)
                    .block(HTTP_TIMEOUT);

            if (res == null || !(res.get("segments") instanceof List<?> list)) {
                throw new RuntimeException("Whisper returned no segments");
            }

            List<Segment> out = new ArrayList<>();
            for (Object o : list) {
                Map<?, ?> s = (Map<?, ?>) o;
                String text = String.valueOf(s.get("text")).trim();
                if (text.isEmpty()) continue;
                out.add(new Segment(
                        offset + ((Number) s.get("start")).doubleValue(),
                        offset + ((Number) s.get("end")).doubleValue(),
                        text));
            }
            return out;
        });
    }

    // ───────────────────────── Timeline blocks ─────────────────────────

    /** Groups segments into blocks that cover 0..videoDuration with no gaps. */
    private List<Block> buildBlocks(List<Segment> segments, double videoDuration) {
        List<Segment> segs = segments.stream().filter(s -> s.start() < videoDuration).toList();
        if (segs.isEmpty()) throw new RuntimeException("No usable speech segments");

        List<Block> blocks = new ArrayList<>();
        StringBuilder text = new StringBuilder();
        double blockStart = 0;
        double speech = 0;

        for (int i = 0; i < segs.size(); i++) {
            Segment s = segs.get(i);
            text.append(s.text()).append(' ');
            speech += Math.max(0, s.end() - s.start());

            boolean last = i == segs.size() - 1;
            double next = last ? videoDuration : segs.get(i + 1).start();
            double len = next - blockStart;
            boolean sentenceEnd = s.text().matches("(?s).*[.?!။。？！]$");

            if (last || (len >= MIN_BLOCK_SEC && sentenceEnd) || len >= MAX_BLOCK_SEC) {
                if (len <= 0) continue;
                blocks.add(new Block(blocks.size(), blockStart, next, speech, text.toString().trim()));
                text.setLength(0);
                speech = 0;
                blockStart = next;
            }
        }

        // A very short final block can't hold a sentence, so merge it into the previous one
        int n = blocks.size();
        if (n > 1 && blocks.get(n - 1).window() < MIN_LAST_BLOCK_SEC) {
            Block b = blocks.remove(n - 1);
            Block a = blocks.remove(n - 2);
            blocks.add(new Block(a.id(), a.start(), b.end(), a.speechSec() + b.speechSec(),
                    a.source() + " " + b.source()));
        }
        return blocks;
    }

    private void saveBlocks(List<Block> blocks, Path path) throws IOException {
        StringBuilder sb = new StringBuilder();
        for (Block b : blocks) {
            sb.append(String.format(Locale.US, "#%d [%.2f - %.2f] ", b.id(), b.start(), b.end()))
                    .append(b.source()).append('\n');
        }
        Files.writeString(path, sb.toString(), StandardCharsets.UTF_8);
    }

    private int charBudget(Block b, double charsPerSec) {
        // Don't ask the model to pad long silent stretches
        double usable = Math.min(b.window(), b.speechSec() + 10);
        return Math.max(20, (int) (usable * charsPerSec * 0.92));
    }

    // ───────────────────────── Script + voice ─────────────────────────

    private List<Narration> narrateBlocks(String jobId, List<Block> blocks, String voice, Path jobDir) throws Exception {
        List<Narration> result = new ArrayList<>();
        double charsPerSec = initialCharsPerSec;
        double measuredChars = 0;
        double measuredSec = 0;
        String previous = "";

        for (int from = 0; from < blocks.size(); from += BATCH_SIZE) {
            List<Block> batch = blocks.subList(from, Math.min(blocks.size(), from + BATCH_SIZE));
            Map<Integer, String> scripts = generateBatch(batch, charsPerSec, previous, blocks.size());

            for (Block b : batch) {
                String text = scripts.get(b.id());
                Path raw = jobDir.resolve(String.format("raw_%03d.mp3", b.id()));
                synthesizeVoice(text, voice, raw);
                double duration = probeDuration(raw);

                for (int attempt = 1; attempt <= MAX_REWRITES && duration / b.window() > MAX_TEMPO; attempt++) {
                    int target = Math.max(15, (int) (text.length() * b.window() / duration * 0.95));
                    log.info("Block {} too long ({}s for {}s slot), rewrite {} to {} chars",
                            b.id(), Math.round(duration), Math.round(b.window()), attempt, target);
                    text = shorten(text, target);
                    synthesizeVoice(text, voice, raw);
                    duration = probeDuration(raw);
                }

                measuredChars += text.length();
                measuredSec += duration;

                Path fitted = jobDir.resolve(String.format("fit_%03d.wav", b.id()));
                double spoken = fitToWindow(raw, fitted, b.window(), duration);
                result.add(new Narration(b, text, fitted, spoken));
                previous = text;

                int progress = 33 + (int) (33.0 * result.size() / blocks.size());
                updateProgress(jobId, progress, "TTS_SYNTHESIS",
                        "Voiced block " + result.size() + "/" + blocks.size());
            }

            // Use the real speaking speed for the next batch
            charsPerSec = measuredChars / measuredSec;
            log.info("Measured TTS speed: {} chars/sec", String.format(Locale.US, "%.2f", charsPerSec));
        }
        return result;
    }

    private Map<Integer, String> generateBatch(List<Block> batch, double charsPerSec,
                                               String previous, int totalBlocks) throws Exception {
        List<Map<String, Object>> items = new ArrayList<>();
        for (Block b : batch) {
            items.add(Map.of("id", b.id(), "maxChars", charBudget(b, charsPerSec), "source", b.source()));
        }

        boolean isFirst = batch.get(0).id() == 0;
        boolean isLast = batch.get(batch.size() - 1).id() == totalBlocks - 1;

        String prompt = "You are a master Burmese movie and video recap narrator (မြန်မာ ရုပ်ရှင်အညွှန်း ဇာတ်လမ်းပြောပြသူ).\n"
                + "Narrate each block below in natural, correctly spelled Myanmar Unicode.\n"
                + "RULES:\n"
                + "1. All blocks are consecutive parts of ONE story. Keep it continuous.\n"
                + "2. Each narration describes ONLY its own block. Never move events between blocks.\n"
                + "3. Never exceed the block's maxChars. Shorter is better than longer. Summarize; do not translate line by line.\n"
                + "4. No markdown, greetings or <think> tags. End every sentence with ။\n"
                + "5. " + (isFirst ? "Start the story at the first block." : "Do not re-introduce the story.") + "\n"
                + "6. " + (isLast ? "Conclude the story in the final block." : "Do not conclude the story yet.") + "\n"
                + "Return ONLY a JSON array with one object per block: [{\"id\":0,\"text\":\"...\"}]\n\n"
                + (previous.isEmpty() ? "" : "PREVIOUS NARRATION (context only):\n" + previous + "\n\n")
                + "BLOCKS:\n" + mapper.writeValueAsString(items);

        return withRetry("Script batch", () -> {
            String response = callLlm(prompt, true);
            int start = response.indexOf('[');
            int end = response.lastIndexOf(']');
            if (start < 0 || end <= start) throw new RuntimeException("LLM did not return a JSON array");

            Map<Integer, String> out = new HashMap<>();
            for (JsonNode node : mapper.readTree(response.substring(start, end + 1))) {
                String text = cleanText(node.path("text").asText(""));
                if (!text.isBlank()) out.put(node.path("id").asInt(-1), text);
            }
            for (Block b : batch) {
                if (!out.containsKey(b.id())) throw new RuntimeException("LLM skipped block " + b.id());
            }
            return out;
        });
    }

    private String shorten(String text, int targetChars) throws Exception {
        String prompt = "Rewrite this Burmese narration to at most " + targetChars + " characters. "
                + "Keep the main event, natural storytelling style, and end sentences with ။. "
                + "Return only the Burmese text.\n\n" + text;
        return withRetry("Shorten", () -> {
            String out = cleanText(callLlm(prompt, false));
            if (out.isBlank()) throw new RuntimeException("Empty rewrite");
            return out;
        });
    }

    /** Gemini first, Groq as fallback. */
    private String callLlm(String prompt, boolean json) {
        if (geminiApiKey != null && !geminiApiKey.isBlank()) {
            try {
                Map<String, Object> config = new HashMap<>();
                config.put("maxOutputTokens", 16000);
                if (json) config.put("responseMimeType", "application/json");

                Map<String, Object> req = Map.of(
                        "contents", List.of(Map.of("parts", List.of(Map.of("text", prompt)))),
                        "generationConfig", config);

                Map<?, ?> res = webClient.post()
                        .uri("https://generativelanguage.googleapis.com/v1beta/models/" + geminiModel + ":generateContent")
                        .header("x-goog-api-key", geminiApiKey.trim())
                        .bodyValue(req)
                        .retrieve()
                        .bodyToMono(Map.class)
                        .block(HTTP_TIMEOUT);

                Map<?, ?> candidate = (Map<?, ?>) ((List<?>) res.get("candidates")).get(0);
                Map<?, ?> content = (Map<?, ?>) candidate.get("content");
                StringBuilder sb = new StringBuilder();
                for (Object o : (List<?>) content.get("parts")) {
                    Map<?, ?> part = (Map<?, ?>) o;
                    if (!Boolean.TRUE.equals(part.get("thought")) && part.get("text") != null) {
                        sb.append(part.get("text"));
                    }
                }
                if (!sb.toString().isBlank()) return sb.toString();
                log.warn("Gemini returned no text. finishReason={}", candidate.get("finishReason"));
            } catch (WebClientResponseException e) {
                log.warn("Gemini failed: {} body={}", e.getStatusCode(), e.getResponseBodyAsString());
            } catch (Exception e) {
                log.warn("Gemini failed: {}", e.toString());
            }
        }

        Map<String, Object> req = Map.of(
                "model", groqChatModel,
                "max_completion_tokens", 8000,
                "messages", List.of(
                        Map.of("role", "system", "content",
                                "You are a professional Burmese movie narrator. Follow the output format exactly."),
                        Map.of("role", "user", "content", prompt)));

        Map<?, ?> res = webClient.post()
                .uri("https://api.groq.com/openai/v1/chat/completions")
                .header("Authorization", "Bearer " + groqApiKey.trim())
                .bodyValue(req)
                .retrieve()
                .bodyToMono(Map.class)
                .block(HTTP_TIMEOUT);

        Map<?, ?> choice = (Map<?, ?>) ((List<?>) res.get("choices")).get(0);
        Map<?, ?> message = (Map<?, ?>) choice.get("message");
        return (String) message.get("content");
    }

    private void synthesizeVoice(String text, String voice, Path outputPath) throws Exception {
        Map<String, Object> req = Map.of(
                "text", text,
                "voiceName", voice != null && voice.contains("Thiha") ? "ECHO" : "NOVA",
                "language", "myanmar",
                "speed", 1.0);

        byte[] audio = withRetry("TTS", () -> {
            byte[] bytes = webClient.post()
                    .uri("http://localhost:5005/tts-batch")
                    .bodyValue(req)
                    .retrieve()
                    .bodyToMono(byte[].class)
                    .block(HTTP_TIMEOUT);
            if (bytes == null || bytes.length == 0) throw new RuntimeException("TTS returned empty audio");
            return bytes;
        });
        Files.write(outputPath, audio);
    }

    // ───────────────────────── Audio timing ─────────────────────────

    /**
     * Makes the clip exactly `window` seconds: speeds up if too long, pads silence if short.
     * Returns the spoken length, used for subtitle timing.
     */
    private double fitToWindow(Path raw, Path out, double window, double speechSec) throws Exception {
        double tempo = Math.max(1.0, speechSec / window);
        if (tempo > MAX_TEMPO) {
            log.warn("{} needs tempo {} after rewrites", raw.getFileName(), String.format(Locale.US, "%.2f", tempo));
        }
        run(List.of(ffmpeg(), "-y", "-i", abs(raw),
                "-af", String.format(Locale.US, "atempo=%.4f,apad", tempo),
                "-t", String.format(Locale.US, "%.3f", window),
                "-ar", "24000", "-ac", "1", "-c:a", "pcm_s16le",
                abs(out)), null);
        return Math.min(window, speechSec / tempo);
    }

    private void concatAudio(List<Narration> narrations, Path jobDir, Path output) throws Exception {
        StringBuilder list = new StringBuilder();
        for (Narration n : narrations) {
            // Paths are relative to the list file
            list.append("file '").append(n.audio().getFileName()).append("'\n");
        }
        Path listFile = jobDir.resolve("concat.txt");
        Files.writeString(listFile, list.toString(), StandardCharsets.UTF_8);

        run(List.of(ffmpeg(), "-y", "-f", "concat", "-safe", "0",
                "-i", abs(listFile), "-c", "copy", abs(output)), null);
    }

    // ───────────────────────── Subtitles ─────────────────────────

    private void generateAssSubtitles(List<Narration> narrations, Path assPath, LongRecapRequest req) throws IOException {
        String primary = hexToAssColor(req.primaryColor);
        String outline = hexToAssColor(req.outlineColor);
        int alignment = "top".equalsIgnoreCase(req.position) ? 8 : ("center".equalsIgnoreCase(req.position) ? 5 : 2);
        int borderStyle = req.hasBackground ? 3 : 1; // 3 = opaque box, 1 = outline
        String font = req.fontFamily.replaceAll("[,\\r\\n]", "");

        StringBuilder sb = new StringBuilder();
        sb.append("[Script Info]\nScriptType: v4.00+\nPlayResX: 1920\nPlayResY: 1080\n\n");
        sb.append("[V4+ Styles]\n");
        sb.append("Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n");
        sb.append("Style: Default,").append(font).append(',').append(req.fontSize).append(',')
                .append(primary).append(",&H000000FF,").append(outline).append(",&H80000000,1,0,0,0,100,100,0,0,")
                .append(borderStyle).append(",3,1,").append(alignment).append(",50,50,60,1\n\n");
        sb.append("[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n");

        for (Narration n : narrations) {
            List<String> sentences = Arrays.stream(n.text().split("(?<=။)|\\R"))
                    .map(String::trim)
                    .filter(s -> !s.isEmpty() && !s.equals("။"))
                    .toList();
            int totalChars = sentences.stream().mapToInt(String::length).sum();

            double start = n.block().start();
            for (String sentence : sentences) {
                double end = start + n.spokenSec() * sentence.length() / totalChars;
                sb.append("Dialogue: 0,").append(formatAssTime(start)).append(',').append(formatAssTime(end))
                        .append(",Default,,0,0,0,,").append(sentence.replace("{", "(").replace("}", ")"))
                        .append('\n');
                start = end;
            }
        }
        Files.writeString(assPath, sb.toString(), StandardCharsets.UTF_8);
    }

    private String hexToAssColor(String hex) {
        if (hex == null || !hex.matches("#?[0-9a-fA-F]{6}")) return "&H00FFFFFF";
        String h = hex.replace("#", "");
        return "&H00" + h.substring(4, 6) + h.substring(2, 4) + h.substring(0, 2); // BGR order
    }

    private String formatAssTime(double seconds) {
        long cs = Math.round(seconds * 100);
        return String.format(Locale.US, "%d:%02d:%02d.%02d",
                cs / 360000, (cs / 6000) % 60, (cs / 100) % 60, cs % 100);
    }

    // ───────────────────────── Final render ─────────────────────────

    private void burnSubtitlesAndMixAudio(Path videoPath, Path audioPath, Path assPath, Path outputPath,
                                          double videoDuration, String jobId) throws Exception {
        String filter = "subtitles='" + escapeFilterPath(assPath)
                + "':fontsdir='" + escapeFilterPath(Paths.get("tools", "fonts")) + "'";

        run(List.of(ffmpeg(), "-y",
                "-i", abs(videoPath),
                "-i", abs(audioPath),
                "-filter_complex", "[0:v]" + filter + "[v]",
                "-map", "[v]", "-map", "1:a",
                "-c:v", "libx264", "-preset", "veryfast", "-crf", "22",
                "-c:a", "aac", "-b:a", "192k",
                "-t", String.format(Locale.US, "%.3f", videoDuration),
                abs(outputPath)), line -> {
            Matcher m = FFMPEG_TIME.matcher(line);
            LongRecapJob job = jobs.get(jobId);
            if (job != null && m.find()) {
                double done = Integer.parseInt(m.group(1)) * 3600
                        + Integer.parseInt(m.group(2)) * 60
                        + Double.parseDouble(m.group(3));
                job.progress = 70 + (int) (25 * Math.min(1.0, done / videoDuration));
            }
        });

        if (!Files.exists(outputPath)) throw new RuntimeException("FFmpeg did not create the final video");
    }

    private String escapeFilterPath(Path path) {
        return abs(path).replace("\\", "/").replace(":", "\\:");
    }

    // ───────────────────────── Helpers ─────────────────────────

    /** Runs a command, drains its output, and throws with the last lines if it fails. */
    private void run(List<String> command, Consumer<String> onLine) throws Exception {
        Process p = new ProcessBuilder(command).redirectErrorStream(true).start();
        Deque<String> tail = new ArrayDeque<>();
        try (BufferedReader r = new BufferedReader(new InputStreamReader(p.getInputStream(), StandardCharsets.UTF_8))) {
            String line;
            while ((line = r.readLine()) != null) {
                if (onLine != null) onLine.accept(line);
                tail.addLast(line);
                if (tail.size() > 15) tail.removeFirst();
            }
        }
        int exit = p.waitFor();
        if (exit != 0) {
            throw new RuntimeException(Paths.get(command.get(0)).getFileName() + " failed (exit " + exit + "):\n"
                    + String.join("\n", tail));
        }
    }

    private double probeDuration(Path path) throws Exception {
        List<String> output = new ArrayList<>();
        run(List.of(findExecutable("tools/ffprobe.exe", "ffprobe"), "-v", "error",
                "-show_entries", "format=duration",
                "-of", "default=noprint_wrappers=1:nokey=1",
                abs(path)), output::add);
        for (String line : output) {
            try {
                double d = Double.parseDouble(line.trim());
                if (d > 0) return d;
            } catch (NumberFormatException ignored) {
                // skip ffprobe warnings
            }
        }
        throw new RuntimeException("Could not read duration of " + path);
    }

    /** Up to 4 attempts with growing waits, which also helps with 429 rate limits. */
    private <T> T withRetry(String name, Callable<T> task) throws Exception {
        Exception last = null;
        for (int attempt = 1; attempt <= 4; attempt++) {
            try {
                return task.call();
            } catch (Exception e) {
                last = e;
                String detail = e instanceof WebClientResponseException w
                        ? w.getStatusCode() + " " + w.getResponseBodyAsString()
                        : e.toString();
                log.warn("{} attempt {} failed: {}", name, attempt, detail);
                if (attempt < 4) Thread.sleep(attempt * 10_000L);
            }
        }
        throw new RuntimeException(name + " failed after 4 attempts: " + last.getMessage(), last);
    }

    private String cleanText(String t) {
        if (t == null) return "";
        return t.replaceAll("(?s)<think>.*?</think>", "")
                .replaceAll("[*#`]", "")
                .trim();
    }

    private String ffmpeg() {
        return findExecutable("tools/ffmpeg.exe", "ffmpeg");
    }

    private String abs(Path path) {
        return path.toAbsolutePath().toString();
    }

    private String findExecutable(String localPath, String defaultCmd) {
        File f = new File(localPath);
        return f.exists() ? f.getAbsolutePath() : defaultCmd;
    }
}