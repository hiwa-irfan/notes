// A thin layer over whisper.cpp for Leaves. It runs inside a web worker, one recording at a time.
#include "whisper.h"
#include <emscripten.h>
#include <string>
#include <vector>
#include <cstring>

// The model is read straight from the file in pieces, so it is never in memory twice
EM_JS(int, js_read, (double at, uint8_t * to, int len), { return Module.leavesRead(at, to, len); });
EM_JS(void, js_progress, (int p), { Module.leavesProgress(p); });

struct Reader {
    double at = 0, end = 0, size = 0;
    std::vector<uint8_t> buf;
    size_t pos = 0;
};

static size_t r_read(void * ctx, void * out, size_t n) {
    Reader & r = *(Reader *) ctx;
    uint8_t * o = (uint8_t *) out;
    size_t done = 0;
    while (done < n) {
        if (r.pos == r.buf.size()) {
            double left = r.size - r.at;
            if (left <= 0) break;
            size_t want = left < 4194304.0 ? (size_t) left : 4194304;
            r.buf.resize(want);
            int got = js_read(r.at, r.buf.data(), (int) want);
            if (got <= 0) { r.buf.clear(); r.pos = 0; break; }
            r.buf.resize(got);
            r.at += got;
            r.pos = 0;
        }
        size_t k = std::min(n - done, r.buf.size() - r.pos);
        memcpy(o + done, r.buf.data() + r.pos, k);
        r.pos += k;
        done += k;
    }
    if (done < n) memset(o + done, 0, n - done);
    return done;
}
static bool r_eof(void * ctx) {
    Reader & r = *(Reader *) ctx;
    return r.pos == r.buf.size() && r.at >= r.size;
}
static void r_close(void *) {}
static void quiet(enum ggml_log_level, const char *, void *) {}

static whisper_context * C = nullptr;
static std::string text, lang;

extern "C" {
EMSCRIPTEN_KEEPALIVE int lv_open(double size) {
    whisper_log_set(quiet, nullptr);
    if (C) { whisper_free(C); C = nullptr; }
    Reader r;
    r.size = size;
    whisper_model_loader l = { &r, r_read, r_eof, r_close };
    whisper_context_params p = whisper_context_default_params();
    p.use_gpu = false;
    p.flash_attn = false;
    C = whisper_init_with_params(&l, p);
    return C ? (whisper_is_multilingual(C) ? 2 : 1) : 0;
}
EMSCRIPTEN_KEEPALIVE float * lv_room(int n) { return (float *) malloc(sizeof(float) * n); }
EMSCRIPTEN_KEEPALIVE int lv_hear(float * pcm, int n, const char * in, int threads) {
    if (!C) return -1;
    whisper_full_params p = whisper_full_default_params(WHISPER_SAMPLING_GREEDY);
    p.print_progress = p.print_realtime = p.print_timestamps = p.print_special = false;
    p.n_threads = threads;
    p.language = whisper_is_multilingual(C) ? in : "en";
    p.no_context = true;
    p.suppress_nst = true;
    p.progress_callback = [](whisper_context *, whisper_state *, int v, void *) { js_progress(v); };
    int e = whisper_full(C, p, pcm, n);
    free(pcm);
    text.clear();
    if (e) return e;
    for (int i = 0; i < whisper_full_n_segments(C); i++) text += whisper_full_get_segment_text(C, i);
    lang = whisper_lang_str(whisper_full_lang_id(C));
    return 0;
}
EMSCRIPTEN_KEEPALIVE const char * lv_text() { return text.c_str(); }
EMSCRIPTEN_KEEPALIVE const char * lv_lang() { return lang.c_str(); }
}
