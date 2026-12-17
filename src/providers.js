/* Free-model providers, called straight from the browser. Keys live in memory only (never stored, never logged).
   Every provider returns {text, usage:{tokens}} so the app can count calls and tokens for the AI disclosure. */
(function (root) {
  'use strict';

  function withTimeout(ms) {
    var c = new AbortController();
    var id = setTimeout(function () { c.abort(); }, ms);
    return { signal: c.signal, done: function () { clearTimeout(id); } };
  }
  function approxTokens(s) { return Math.ceil(String(s || '').length / 4); }

  async function errDetail(r) {
    try { var j = await r.json(); var m = j && j.error && j.error.message; return m ? ': ' + String(m).slice(0, 140) : ''; } catch (e) { return ''; }
  }

  // Google retires and renames Gemini models. If the chosen model returns 404, ask the API which Flash
  // models THIS key can use (ListModels), prefer the lightest stable one, and retry once.
  async function pickGeminiModel(key) {
    var r = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', { headers: { 'x-goog-api-key': key } });
    if (!r.ok) return null;
    var j = await r.json();
    var ids = (j.models || []).filter(function (m) {
      return (m.supportedGenerationMethods || []).indexOf('generateContent') !== -1;
    }).map(function (m) { return String(m.name || '').replace(/^models\//, ''); }).filter(function (id) {
      return /flash/i.test(id) && !/(preview|exp|image|tts|live|audio|thinking|robotics|computer|embed|latest)/i.test(id);
    });
    function ver(id) { var m = id.match(/(\d+(?:\.\d+)?)/); return m ? parseFloat(m[1]) : 0; }
    ids.sort(function (a, b) {
      var la = /lite/i.test(a) ? 0 : 1, lb = /lite/i.test(b) ? 0 : 1;
      return la - lb || ver(b) - ver(a);
    });
    return ids[0] || null;
  }

  async function callGemini(cfg, prompt, meter, retried) {
    var t = withTimeout(60000);
    try {
      var url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(cfg.model) + ':generateContent';
      var r = await fetch(url, {
        method: 'POST', signal: t.signal,
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': cfg.key },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0, responseMimeType: 'application/json' } })
      });
      if (!r.ok) {
        if (r.status === 404 && !retried) {
          var alt = await pickGeminiModel(cfg.key);
          if (alt && alt !== cfg.model) {
            cfg.model = alt; cfg.switched = true;
            if (meter) meter.calls++;
            return await callGemini(cfg, prompt, meter, true);
          }
        }
        throw new Error('Gemini HTTP ' + r.status + (await errDetail(r)));
      }
      var j = await r.json();
      var text = (((j.candidates || [])[0] || {}).content || {}).parts;
      text = text ? text.map(function (p) { return p.text || ''; }).join('') : '';
      var u = j.usageMetadata && j.usageMetadata.totalTokenCount;
      return { text: text, usage: { tokens: u || approxTokens(prompt) + approxTokens(text) } };
    } finally { t.done(); }
  }

  async function callGroq(cfg, prompt) {
    var t = withTimeout(60000);
    try {
      var r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST', signal: t.signal,
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + cfg.key },
        body: JSON.stringify({ model: cfg.model, temperature: 0, messages: [{ role: 'user', content: prompt }] })
      });
      if (!r.ok) throw new Error('Groq HTTP ' + r.status + (await errDetail(r)));
      var j = await r.json();
      var text = (((j.choices || [])[0] || {}).message || {}).content || '';
      return { text: text, usage: { tokens: (j.usage && j.usage.total_tokens) || approxTokens(prompt) + approxTokens(text) } };
    } finally { t.done(); }
  }

  async function callOllama(cfg, prompt) {
    var t = withTimeout(180000);
    try {
      var base = (cfg.url || 'http://localhost:11434').replace(/\/$/, '');
      var r = await fetch(base + '/api/chat', {
        method: 'POST', signal: t.signal, headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: cfg.model, stream: false, options: { temperature: 0 }, messages: [{ role: 'user', content: prompt }] })
      });
      if (!r.ok) throw new Error('Ollama HTTP ' + r.status);
      var j = await r.json();
      var text = (j.message && j.message.content) || '';
      var tok = (j.prompt_eval_count || 0) + (j.eval_count || 0);
      return { text: text, usage: { tokens: tok || approxTokens(prompt) + approxTokens(text) } };
    } finally { t.done(); }
  }

  var IMPL = { gemini: callGemini, groq: callGroq, ollama: callOllama };

  // Fallback chain: try each configured provider in order; move on after an error (quota, network, bad key).
  // meter.calls counts every attempted request, so the AI disclosure is honest about retries.
  function makeChain(configs, meter) {
    return async function (prompt) {
      var errors = [];
      for (var i = 0; i < configs.length; i++) {
        var cfg = configs[i];
        meter.calls++;
        try {
          var res = await IMPL[cfg.provider](cfg, prompt, meter);
          meter.tokens += res.usage.tokens;
          var label = cfg.provider + ':' + cfg.model;
          if (meter.models.indexOf(label) === -1) meter.models.push(label);
          return res;
        } catch (e) { errors.push(cfg.provider + ' -> ' + e.message); }
      }
      throw new Error('All providers failed: ' + errors.join('; '));
    };
  }

  var api = { makeChain: makeChain, callGemini: callGemini, callGroq: callGroq, callOllama: callOllama, approxTokens: approxTokens, pickGeminiModel: pickGeminiModel };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Providers = api;
})(typeof window !== 'undefined' ? window : globalThis);
