import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";
import type {
  CanvaTitleOption,
  CaptionGenerationResult,
  CaptionModelId,
  CaptionVariant,
  FactVerificationModule,
  LengthTarget,
  SourceInputItem,
  ViralHookSuggestion,
} from "./src/types.ts";
import { VALID_CAPTION_MODELS } from "./src/data/models.ts";
import {
  analyzeMonetizationSignals,
  assembleCaptionText,
  auditCanvaTitleLines,
  detectSourceOverlapPhrases,
  getLengthRangeBounds,
  normalizeQuoteTypography,
  runCaptionQualityAudit,
} from "./src/utils/auditor.ts";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const LATEST_PRIMARY_MODEL = "gemini-4-neon";
const FLASH_LATEST_MODEL = "gemini-4-hydrogen";
const FLASH_LITE_MODEL = "gemini-3.1-flash-lite";

function getAiClient(timeoutMs = 60000) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    const err: any = new Error("GEMINI_API_KEY is not configured in environment.");
    err.status = 400;
    err.code = "API_KEY_MISSING";
    throw err;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      timeout: timeoutMs,
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function classifyGeminiError(err: any): {
  status: number;
  errorCode: string;
  isResourceExhausted: boolean;
  isRetryable: boolean;
  rawMessage: string;
} {
  const rawMessage = String(err?.message || err || "Unknown Gemini API error");
  const status =
    typeof err?.status === "number"
      ? err.status
      : typeof err?.code === "number"
      ? err.code
      : rawMessage.includes("429") || rawMessage.includes("RESOURCE_EXHAUSTED")
      ? 429
      : rawMessage.includes("504") || rawMessage.includes("DEADLINE_EXCEEDED")
      ? 504
      : rawMessage.includes("503") || rawMessage.includes("UNAVAILABLE")
      ? 503
      : rawMessage.includes("502")
      ? 502
      : rawMessage.includes("404") || rawMessage.includes("NOT_FOUND")
      ? 404
      : rawMessage.includes("403") || rawMessage.includes("PERMISSION_DENIED")
      ? 403
      : 500;

  const isResourceExhausted =
    status === 429 ||
    rawMessage.includes("RESOURCE_EXHAUSTED") ||
    rawMessage.toLowerCase().includes("quota") ||
    rawMessage.toLowerCase().includes("rate limit");

  const isTimeoutOrDeadline =
    status === 504 ||
    status === 408 ||
    rawMessage.includes("DEADLINE_EXCEEDED") ||
    rawMessage.toLowerCase().includes("timeout") ||
    rawMessage.toLowerCase().includes("timed out") ||
    rawMessage.toLowerCase().includes("aborted");

  const isUnavailable =
    status === 503 ||
    status === 502 ||
    status === 500 ||
    rawMessage.includes("UNAVAILABLE") ||
    rawMessage.includes("INTERNAL") ||
    rawMessage.includes("overloaded");

  let errorCode = "GEMINI_API_ERROR";
  if (isResourceExhausted) {
    errorCode = "RESOURCE_EXHAUSTED";
  } else if (status === 403 || rawMessage.includes("PERMISSION_DENIED")) {
    errorCode = "PERMISSION_DENIED";
  } else if (status === 400 && rawMessage.includes("API_KEY")) {
    errorCode = "API_KEY_INVALID";
  } else if (isTimeoutOrDeadline) {
    errorCode = "DEADLINE_EXCEEDED";
  } else if (isUnavailable) {
    errorCode = "SERVICE_UNAVAILABLE";
  }

  return {
    status,
    errorCode,
    isResourceExhausted,
    isRetryable: isResourceExhausted || isUnavailable || isTimeoutOrDeadline,
    rawMessage,
  };
}

const modelCooldownUntil = new Map<string, number>();

function isModelCoolingDown(model: string): boolean {
  const until = modelCooldownUntil.get(model) || 0;
  return Date.now() < until;
}

function setModelCooldown(model: string, durationMs: number) {
  modelCooldownUntil.set(model, Date.now() + durationMs);
}

// ============================================================
// LIVE 3-WEBSITE CROSS-VERIFICATION ENGINE
// ============================================================
interface WebSearchResult {
  title: string;
  url: string;
  source: string;
  snippet: string;
  articleExcerpt?: string;
  pubDate?: string;
}

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractOriginalSourceTokens(combinedSourceText: string, explicitAttr?: string): string[] {
  const sourceLine =
    combinedSourceText
      .split("\n")
      .find((l) => /^(?:source|kênh|nguồn)\s*:/i.test(l.trim())) || "";
  const cleaned = `${explicitAttr || ""} ${sourceLine.replace(/^(?:source|kênh|nguồn)\s*:/i, "")}`.toLowerCase();
  const tokens = cleaned
    .split(/[\/,|]+/)
    .map((s) => s.trim().replace(/[^a-z0-9]/g, ""))
    .filter((s) => s.length >= 4 && !/^(news|county|story|original|source)$/.test(s));
  return [...new Set(tokens)];
}

function isSameAsOriginalSource(
  sourceName: string,
  url: string,
  originalTokens: string[]
): boolean {
  if (originalTokens.length === 0) return false;
  const hay = `${sourceName} ${url}`.toLowerCase().replace(/[^a-z0-9]/g, "");
  return originalTokens.some((tok) => hay.includes(tok));
}

async function searchGoogleNewsRss(query: string): Promise<WebSearchResult[]> {
  try {
    const url = `https://news.google.com/rss/search?q=${encodeURIComponent(
      query
    )}&hl=en-US&gl=US&ceid=US:en`;
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; PawsitiveStoryLab/1.0)" },
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return [];
    const xml = await res.text();
    const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0, 8);
    return items.map((m) => {
      const block = m[1];
      const title = decodeHtmlEntities(
        (block.match(/<title>([\s\S]*?)<\/title>/)?.[1] || "").replace(/<!\[CDATA\[|\]\]>/g, "")
      );
      const link = (block.match(/<link>([\s\S]*?)<\/link>/)?.[1] || "").trim();
      const pubDate = (block.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1] || "").trim();
      const source = decodeHtmlEntities(
        (block.match(/<source[^>]*>([\s\S]*?)<\/source>/)?.[1] || "").replace(/<!\[CDATA\[|\]\]>/g, "")
      );
      const desc = decodeHtmlEntities(
        (block.match(/<description>([\s\S]*?)<\/description>/)?.[1] || "").replace(/<!\[CDATA\[|\]\]>/g, "")
      );
      return {
        title,
        url: link,
        source: source || "News Outlet",
        snippet: desc || title,
        pubDate,
      };
    });
  } catch {
    return [];
  }
}

async function searchBingNewsRss(query: string): Promise<WebSearchResult[]> {
  try {
    const url = `https://www.bing.com/news/search?q=${encodeURIComponent(
      query
    )}&format=rss&mkt=en-US`;
    const res = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
      },
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return [];
    const xml = await res.text();
    const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0, 6);
    const results: WebSearchResult[] = [];

    for (const m of items) {
      const block = m[1];
      const title = decodeHtmlEntities(
        (block.match(/<title>([\s\S]*?)<\/title>/)?.[1] || "").replace(/<!\[CDATA\[|\]\]>/g, "")
      );
      const rawLink = (block.match(/<link>([\s\S]*?)<\/link>/)?.[1] || "")
        .replace(/&amp;/g, "&")
        .trim();
      const unwrapped = rawLink.match(/[?&]url=([^&]+)/)?.[1];
      const finalUrl = unwrapped ? decodeURIComponent(unwrapped) : rawLink;
      if (!finalUrl.startsWith("http")) continue;

      let source = decodeHtmlEntities(
        (block.match(/<News:Source>([\s\S]*?)<\/News:Source>/i)?.[1] || "").replace(
          /<!\[CDATA\[|\]\]>/g,
          ""
        )
      );
      if (!source) {
        try {
          source = new URL(finalUrl).hostname.replace(/^www\./, "");
        } catch {
          source = "Web Source";
        }
      }
      const desc = decodeHtmlEntities(
        (block.match(/<description>([\s\S]*?)<\/description>/)?.[1] || "").replace(
          /<!\[CDATA\[|\]\]>/g,
          ""
        )
      );
      const pubDate = (block.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1] || "").trim();

      if (/reddit\.com|quora\.com|pinterest\.com|tiktok\.com/i.test(finalUrl)) continue;

      results.push({
        title,
        url: finalUrl,
        source,
        snippet: desc || title,
        pubDate,
      });
    }
    return results;
  } catch {
    return [];
  }
}

async function resolveGoogleNewsUrl(gUrl: string): Promise<string> {
  if (!gUrl.includes("news.google.com/rss/articles/")) return gUrl;
  try {
    const page = await fetch(gUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
      },
      signal: AbortSignal.timeout(2000),
    }).then((r) => r.text());

    const id = page.match(/data-n-a-id="([^"]+)"/)?.[1];
    const ts = page.match(/data-n-a-ts="([^"]+)"/)?.[1];
    const sg = page.match(/data-n-a-sg="([^"]+)"/)?.[1];
    if (!id || !ts || !sg) return gUrl;

    const payload =
      "f.req=" +
      encodeURIComponent(
        JSON.stringify([
          [
            [
              "Fbv4je",
              JSON.stringify([
                "garturlreq",
                [
                  ["X", "X", ["X", "X"], null, null, 1, 1, "US:en", null, 1, null, null, null, null, null, 0, 1],
                  "X",
                  "X",
                  1,
                  [1, 1, 1],
                  1,
                  1,
                  null,
                  0,
                  0,
                  null,
                  0,
                ],
                id,
                Number(ts),
                sg,
              ]),
              null,
              "generic",
            ],
          ],
        ])
      );

    const dec = await fetch("https://news.google.com/_/DotsSplashUi/data/batchexecute", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
        "User-Agent": "Mozilla/5.0",
      },
      body: payload,
      signal: AbortSignal.timeout(2000),
    }).then((r) => r.text());

    const unescaped = dec.replace(/\\"/g, '"');
    const match = unescaped.match(/garturlres","(https?:\/\/[^"]+)"/);
    return match?.[1] || gUrl;
  } catch {
    return gUrl;
  }
}

async function fetchExternalArticleExcerpt(url: string): Promise<string> {
  if (!url.startsWith("http") || url.includes("news.google.com")) return "";
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml",
      },
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return "";
    const rawHtml = await res.text();
    const cleanedHtml = rawHtml
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
      .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
      .replace(/<(?:nav|header|footer|aside)[\s\S]*?<\/(?:nav|header|footer|aside)>/gi, " ");

    const paragraphs = [...cleanedHtml.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)]
      .map((m) => decodeHtmlEntities(m[1]))
      .filter(
        (t) =>
          t.length >= 45 &&
          !/cookie|privacy policy|subscribe|newsletter|all rights reserved|sign up|enable javascript|terms of use/i.test(
            t
          )
      );

    if (paragraphs.length === 0) return "";
    return paragraphs.join("\n").slice(0, 1400);
  } catch {
    return "";
  }
}

function extractStoryKeywords(text: string): { entities: string[]; keywords: string[] } {
  const allLines = text
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !/^(?:source|kênh|nguồn)\s*:/i.test(l));

  const headlineLine = allLines.find((l) => /^headline\s*:/i.test(l)) || allLines[0] || "";
  const bodyLines = allLines.filter((l) => !/^headline\s*:/i.test(l));
  const entitySourceLines = bodyLines.length > 0 ? bodyLines : allLines;

  const stopEntities = new Set([
    "headline", "source", "the", "when", "after", "one", "before", "staff",
    "however", "today", "meanwhile", "while", "another", "instead",
    "volunteers", "caretakers", "troopers", "police", "tucked", "for",
    "because", "despite", "seeing", "many", "even", "their", "inside",
    "chained", "animal", "story", "caption", "levi",
    "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday",
    "january", "february", "march", "april", "may", "june", "july", "august",
    "september", "october", "november", "december",
  ]);

  const rawEntities: string[] = [];
  for (const line of entitySourceLines) {
    const matches =
      line.match(
        /\b(?:[A-Z]{2,}(?:[ \t]+of[ \t]+[A-Z][a-zA-Z0-9-]+){0,2}|[A-Z][a-z]+(?:[ \t]+(?:of[ \t]+)?[A-Z][a-z]+){0,2})\b/g
      ) || [];
    for (const m of matches) {
      const trimmed = m.trim();
      const firstWordLower = trimmed.split(/\s+/)[0].toLowerCase();
      if (trimmed.length < 2) continue;
      if (stopEntities.has(trimmed.toLowerCase()) || stopEntities.has(firstWordLower)) {
        if (!/^(levi)$/i.test(trimmed)) continue;
      }
      if (
        line.startsWith(trimmed) &&
        /^(when|after|before|while|once|until|although|though|since|during|despite|tucked|seeing|chained|determined|animal|story|does|what|one|two|three|for)$/i.test(
          firstWordLower
        )
      ) {
        continue;
      }
      rawEntities.push(trimmed);
    }
  }
  const entities = [...new Set(rawEntities)].slice(0, 8);

  const stopWords = new Set([
    "the", "and", "for", "with", "that", "this", "from", "into", "when", "after",
    "before", "about", "their", "there", "they", "have", "been", "were", "was",
    "his", "her", "she", "him", "had", "has", "not", "but", "who", "what",
    "which", "where", "while", "also", "soon", "found", "took", "kept", "spent",
    "headline", "source", "story", "article", "young", "same", "favorite", "one",
    "other", "another", "only", "first", "went", "home", "note", "could", "named",
  ]);

  const combinedForKw = `${headlineLine} ${bodyLines.slice(0, 3).join(" ")}`;
  const keywordMatches =
    combinedForKw
      .replace(/^headline\s*:\s*/i, "")
      .toLowerCase()
      .match(/\b[a-z]{3,}\b/g) || [];
  const keywords = [...new Set(keywordMatches.filter((w) => !stopWords.has(w)))].slice(0, 8);

  return { entities, keywords };
}

function buildHeuristicQueries(text: string): string[] {
  const { entities, keywords } = extractStoryKeywords(text);
  const firstEntity = entities[0] || "";
  const extraEntities = entities.slice(1, 5).join(" ");
  const queries: string[] = [];

  if (entities.length > 0 && keywords.length > 0) {
    queries.push(`${entities.slice(0, 3).join(" ")} ${keywords.slice(0, 3).join(" ")}`.trim());
  }
  if (firstEntity || keywords.length > 0) {
    const topKw = keywords.slice(0, 5).join(" ");
    const q2 =
      firstEntity && !topKw.toLowerCase().includes(firstEntity.toLowerCase())
        ? `${firstEntity} ${topKw}`
        : topKw;
    if (q2.trim()) queries.push(q2.trim());
  }
  if (extraEntities) {
    queries.push(`${firstEntity} ${extraEntities}`.trim());
  }
  if (queries.length === 0) {
    queries.push(
      text
        .replace(/[^\w\s-]/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 70)
    );
  }
  return [...new Set(queries.filter((q) => q.length >= 6))].slice(0, 3);
}

function scoreSearchResultRelevance(
  item: WebSearchResult,
  entities: string[],
  keywords: string[]
): number {
  const text = `${item.title} ${item.snippet}`.toLowerCase();
  if (
    /\b(best\s+dog\s+toys|wirecutter|calming\s+aids|buying\s+guide|gift\s+guide|review|top\s+\d+\s+toys)\b/i.test(
      text
    )
  ) {
    return -10;
  }

  let score = 0;
  const firstEntity = entities[0]?.toLowerCase() || "";
  const hasPrimaryEntity = Boolean(firstEntity && text.includes(firstEntity));
  if (hasPrimaryEntity) score += 6;

  for (const ent of entities.slice(1, 6)) {
    const words = ent.toLowerCase().split(/\s+/).filter((w) => w.length >= 4);
    if (words.some((w) => text.includes(w))) score += 2;
  }

  let keywordHits = 0;
  for (const kw of keywords.slice(0, 6)) {
    if (text.includes(kw.toLowerCase())) {
      keywordHits += 1;
      score += 1;
    }
  }

  if (!hasPrimaryEntity && keywordHits < 2) return 0;
  return score;
}

async function runServerSideWebSearch(
  combinedText: string,
  explicitAttribution?: string
): Promise<{ queries: string[]; results: WebSearchResult[] }> {
  const queries = buildHeuristicQueries(combinedText);
  const { entities, keywords } = extractStoryKeywords(combinedText);
  const originalTokens = extractOriginalSourceTokens(combinedText, explicitAttribution);
  const candidates: WebSearchResult[] = [];
  const seenKeys = new Set<string>();

  await Promise.allSettled(
    queries.map(async (q) => {
      const [gnewsResults, bingResults] = await Promise.all([
        searchGoogleNewsRss(q),
        searchBingNewsRss(q),
      ]);
      for (const item of [...bingResults, ...gnewsResults]) {
        const key = `${item.source.toLowerCase()}::${item.title.toLowerCase().slice(0, 45)}`;
        if (item.url && !seenKeys.has(key)) {
          seenKeys.add(key);
          candidates.push(item);
        }
      }
    })
  );

  const scored = candidates
    .map((item) => ({
      item,
      score: scoreSearchResultRelevance(item, entities, keywords),
      isOriginal: isSameAsOriginalSource(item.source, item.url, originalTokens),
    }))
    .filter((entry) => entry.score >= 3)
    .sort((a, b) => {
      if (a.isOriginal !== b.isOriginal) return a.isOriginal ? 1 : -1;
      return b.score - a.score;
    })
    .map((entry) => entry.item);

  const toResolve = scored.slice(0, 7);
  await Promise.allSettled(
    toResolve.map(async (item) => {
      item.url = await resolveGoogleNewsUrl(item.url);
    })
  );

  const distinctExternalSites: WebSearchResult[] = [];
  const seenHosts = new Set<string>();
  for (const item of toResolve) {
    if (distinctExternalSites.length >= 3) break;
    if (isSameAsOriginalSource(item.source, item.url, originalTokens)) continue;
    let host = item.source.toLowerCase();
    try {
      host = new URL(item.url).hostname.replace(/^www\./, "");
    } catch {}
    if (host.includes("news.google.com") || seenHosts.has(host)) continue;
    seenHosts.add(host);
    distinctExternalSites.push(item);
  }

  await Promise.allSettled(
    distinctExternalSites.map(async (site) => {
      const excerpt = await fetchExternalArticleExcerpt(site.url);
      if (excerpt) site.articleExcerpt = excerpt;
    })
  );

  return {
    queries,
    results: [
      ...distinctExternalSites,
      ...scored.filter((c) => !distinctExternalSites.includes(c)),
    ].slice(0, 6),
  };
}

// ============================================================
// STRUCTURED JSON CALLER WITH TEMPERATURE & MODEL ROUTING
// ============================================================
async function callGeminiJsonWithFallback<T>(params: {
  prompt: string;
  systemInstruction: string;
  responseSchema: any;
  temperature: number;
  requestedDepth: string;
  preferredModel?: CaptionModelId;
}): Promise<{ data: T; modelUsed: string }> {
  const {
    prompt,
    systemInstruction,
    responseSchema,
    temperature,
    requestedDepth,
    preferredModel = "auto",
  } = params;
  const isLow = requestedDepth === "LOW";
  const thinkingLevel =
    requestedDepth === "XHIGH"
      ? ThinkingLevel.XHIGH
      : requestedDepth === "HIGH"
      ? ThinkingLevel.HIGH
      : ThinkingLevel.LOW;

  const modelConfigs: Record<
    Exclude<CaptionModelId, "auto">,
    { model: string; level?: ThinkingLevel; timeoutMs: number }
  > = {
    "gemini-4-neon": {
      model: LATEST_PRIMARY_MODEL,
      level: thinkingLevel,
      timeoutMs: isLow ? 55000 : 75000,
    },
    "gemini-4-hydrogen": {
      model: FLASH_LATEST_MODEL,
      level: thinkingLevel,
      timeoutMs: isLow ? 45000 : 60000,
    },
    "gemini-3.1-flash-lite": { model: FLASH_LITE_MODEL, timeoutMs: 35000 },
  };

  let retryModels: Array<{ model: string; level?: ThinkingLevel; timeoutMs: number }>;

  if (preferredModel !== "auto" && modelConfigs[preferredModel]) {
    const primaryAttempt = modelConfigs[preferredModel];
    const fallbackOrder: Array<Exclude<CaptionModelId, "auto">> =
      preferredModel === "gemini-3.1-flash-lite"
        ? ["gemini-4-hydrogen", "gemini-4-neon"]
        : ["gemini-4-hydrogen", "gemini-3.1-flash-lite"];
    const fallbackAttempts = fallbackOrder
      .filter((id) => id !== preferredModel)
      .map((id) => modelConfigs[id])
      .filter((c) => !isModelCoolingDown(c.model));
    retryModels = [primaryAttempt, ...fallbackAttempts];
  } else {
    // Auto Smart Route: Latest flagship (Neon) -> Flash Latest (Hydrogen) -> Flash Lite
    const allCandidates = [
      modelConfigs["gemini-4-neon"],
      modelConfigs["gemini-4-hydrogen"],
      modelConfigs["gemini-3.1-flash-lite"],
    ];
    const activeCandidates = allCandidates.filter((c) => !isModelCoolingDown(c.model));
    retryModels = activeCandidates.length > 0 ? activeCandidates : allCandidates;
  }

  let lastErr: any = null;
  for (const attempt of retryModels) {
    try {
      const client = getAiClient(attempt.timeoutMs);
      const config: Record<string, any> = {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema,
      };
      if (!attempt.model.startsWith("gemini-4-")) {
        config.temperature = temperature;
      }
      if (attempt.level) {
        config.thinkingConfig = { thinkingLevel: attempt.level };
      }

      const resp = await client.models.generateContent({
        model: attempt.model,
        contents: prompt,
        config,
      });

      const parsed = JSON.parse(resp.text || "{}") as T;
      return { data: parsed, modelUsed: attempt.model };
    } catch (e: any) {
      lastErr = e;
      const c = classifyGeminiError(e);
      const canFallback =
        c.isRetryable || c.status === 404 || (preferredModel === "auto" && c.status === 403);
      if (canFallback) {
        setModelCooldown(
          attempt.model,
          c.status === 404 || c.status === 403 ? 600000 : c.status === 503 ? 45000 : 180000
        );
      }
      if (!canFallback) throw e;
    }
  }

  if (lastErr && classifyGeminiError(lastErr).status === 503) {
    await sleep(1200);
    const client = getAiClient(25000);
    const resp = await client.models.generateContent({
      model: FLASH_LITE_MODEL,
      contents: prompt,
      config: {
        systemInstruction,
        temperature,
        responseMimeType: "application/json",
        responseSchema,
      },
    });
    return { data: JSON.parse(resp.text || "{}") as T, modelUsed: FLASH_LITE_MODEL };
  }

  throw lastErr;
}

// ============================================================
// FACT EXTRACTION & HIGH-ENGAGEMENT CAPTION GENERATOR SCHEMAS
// ============================================================
const FACT_MODULE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    originalChannel: { type: Type.STRING },
    ledger: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          field: { type: Type.STRING },
          claim: { type: Type.STRING },
          source: { type: Type.STRING },
          status: { type: Type.STRING },
          confidence: { type: Type.STRING },
        },
        required: ["id", "field", "claim", "source", "status", "confidence"],
      },
    },
    quotes: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          text: { type: Type.STRING },
          speaker: { type: Type.STRING },
          source: { type: Type.STRING },
          verifiedVerbatim: { type: Type.BOOLEAN },
          confidence: { type: Type.STRING },
        },
        required: ["id", "text", "speaker", "source", "verifiedVerbatim", "confidence"],
      },
    },
    statusLedger: {
      type: Type.OBJECT,
      properties: {
        outcomeStatus: { type: Type.STRING },
        fosterStatus: { type: Type.STRING },
        adoptionStatus: { type: Type.STRING },
        medicalPending: { type: Type.STRING },
        summary: { type: Type.STRING },
        adoptionComplete: { type: Type.BOOLEAN },
      },
      required: [
        "outcomeStatus",
        "fosterStatus",
        "adoptionStatus",
        "medicalPending",
        "summary",
        "adoptionComplete",
      ],
    },
    conflicts: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          detail: { type: Type.STRING },
          sources: { type: Type.STRING },
        },
        required: ["detail", "sources"],
      },
    },
    userMustVerify: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
  },
  required: [
    "originalChannel",
    "ledger",
    "quotes",
    "statusLedger",
    "conflicts",
    "userMustVerify",
  ],
};

const GENERATE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    category: { type: Type.STRING },
    emotionalAnchor: { type: Type.STRING },
    hookMechanism: { type: Type.STRING },
    payoff: { type: Type.STRING },
    optimalAngle: {
      type: Type.OBJECT,
      properties: {
        archetypeBlueprint: {
          type: Type.OBJECT,
          properties: {
            archetypeId: { type: Type.STRING },
            archetypeName: { type: Type.STRING },
            hookStrategy: { type: Type.STRING },
            infoDensityRule: { type: Type.STRING },
            quoteAndTwistRule: { type: Type.STRING },
            endingAndCtaStrategy: { type: Type.STRING },
          },
          required: [
            "archetypeId",
            "archetypeName",
            "hookStrategy",
            "infoDensityRule",
            "quoteAndTwistRule",
            "endingAndCtaStrategy",
          ],
        },
        winningAngleName: { type: Type.STRING },
        coreEmotionalTension: { type: Type.STRING },
        targetAudienceResonance: { type: Type.STRING },
        whyItWins: { type: Type.STRING },
        viralHookMechanism: { type: Type.STRING },
        dwellTimeScore: { type: Type.STRING },
        commentVelocityScore: { type: Type.STRING },
        rpmProjection: { type: Type.STRING },
        competingAngles: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              name: { type: Type.STRING },
              focus: { type: Type.STRING },
              score: { type: Type.NUMBER },
              verdict: { type: Type.STRING },
              pros: { type: Type.STRING },
              cons: { type: Type.STRING },
              rpmImpact: { type: Type.STRING },
            },
            required: ["id", "name", "focus", "score", "verdict", "pros", "cons", "rpmImpact"],
          },
        },
        keyGuidelinesUsed: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: [
        "archetypeBlueprint",
        "winningAngleName",
        "coreEmotionalTension",
        "targetAudienceResonance",
        "whyItWins",
        "viralHookMechanism",
        "dwellTimeScore",
        "commentVelocityScore",
        "rpmProjection",
        "competingAngles",
        "keyGuidelinesUsed",
      ],
    },
    variants: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          hookType: { type: Type.STRING },
          whyItWorks: { type: Type.STRING },
          slot1Hook: { type: Type.STRING },
          slot2Discovery: { type: Type.STRING },
          slot3QuoteSetup: { type: Type.STRING },
          slot4VerbatimQuote: { type: Type.STRING },
          slot5EmotionalTurn: { type: Type.STRING },
          slot6NextStep: { type: Type.STRING },
          slot7Cta: { type: Type.STRING },
          factIdsUsed: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: [
          "id",
          "hookType",
          "whyItWorks",
          "slot1Hook",
          "slot2Discovery",
          "slot3QuoteSetup",
          "slot4VerbatimQuote",
          "slot5EmotionalTurn",
          "slot6NextStep",
          "slot7Cta",
          "factIdsUsed",
        ],
      },
    },
    titleLines: { type: Type.ARRAY, items: { type: Type.STRING } },
    titleOptions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          styleName: { type: Type.STRING },
          score: { type: Type.NUMBER },
          lines: { type: Type.ARRAY, items: { type: Type.STRING } },
          rationale: { type: Type.STRING },
          bestForMedia: { type: Type.STRING },
        },
        required: ["id", "styleName", "score", "lines", "rationale", "bestForMedia"],
      },
    },
    firstComment: { type: Type.STRING },
  },
  required: [
    "category",
    "emotionalAnchor",
    "hookMechanism",
    "payoff",
    "optimalAngle",
    "variants",
    "titleLines",
    "titleOptions",
    "firstComment",
  ],
};

const PV_WRITER_SYSTEM_ROLE = `You are the lead viral storyteller for PAWSITIVEVIBES STORY LAB (PV), a US Facebook dog-rescue & animal-welfare page optimizing for Facebook's 2025–2026 Feed algorithm (dwell time, "See more" click rate, authentic multi-word comments, and shares).
Primary Audience (Facebook Insights): 81.9% age 55+ (68.5% age 65+), predominantly Women, 96.5% Tier-1 English-speaking (US 58.1%, CA 18.2%, UK 11.5%, AU 6.8%, NZ 1.9%).

HOW TO WRITE HIGH-RETENTION, UNFORGETTABLE STORY CAPTIONS FOR THIS AUDIENCE:
1. Thumb-Stop Hook Before "See more" (~95–125 chars; visible fold ~138 chars):
   - First 40 characters MUST anchor a real, concrete visual scene (who + what/where) to stop a 55+ reader's thumb immediately.
   - Close lines 1–2 on an honest Curiosity Gap that triggers an active "See more" tap (Facebook's strongest dwell-time signal). NEVER spoil the emotional payoff in the hook, and NEVER open with medical jargon/treatment before readers care about the animal.
2. Scroll-Stopping Image Title (TOBI — Text Overlay Based Image 1080×1350 / 4:5):
   - Its ONLY job is Pattern-Interrupt + Open Curiosity Loop so readers stop scrolling AND open the caption to find out what happened.
   - NEVER summarize the ending or reveal the quote/outcome on the image; tease the concrete visual mystery in 3 crisp ALL-CAPS lines (<= 24 chars/line) for crystal-clear mobile TOBI readability.
3. Trustworthy Human Warmth, High-RPM Keywords & Zero External Links:
   - Facebook reads captions to match your post with high-paying US advertisers. Naturally weave authentic High-RPM domain keywords (e.g., shelter, rescue, adoption, foster family, veterinary care, specialist, senior, community, home) without stuffing.
   - NEVER include external URLs (http://, https://, www.) in the caption body — Facebook throttles reach on posts with links inside captions. Move any extra context, follow-up thread detail, or source link suggestion to the dedicated First Comment!
   - Reword ALL sourced narrative prose using the Tell-a-Friend / Chunking technique: STRICTLY NEVER copy >= 5 consecutive non-quote prose words from media aggregators (like The Dodo, People, WBNS) to prevent Facebook Unoriginal Content flags! Only keep actual quoted speech inside “...” (and direct Shelter Adoption Appeal openings/dream beats) verbatim.
4. Experience-Based Comment Engine:
   - Facebook ranks multi-word personal stories and shares far higher than generic emoji drops or engagement bait. End with ONE warm, specific open-ended question (<= 18 words) that invites 55+ pet lovers to share a real personal memory or experience.
5. Absolute Factual Discipline & Chronological Fidelity (Zero Fabrication):
   - NEVER invent emotional reactions like "their heart sank", "their hearts broke", "tears welled up", or "could not believe their eyes" unless literally stated in the text. If the source says a worker "noticed a cardboard box sitting in the dirt", keep it purely grounded and factual.
   - TWO-PHASE DISCOVERY SEQUENCE: Never merge what the initial finder saw with what the arriving rescue team counted/discovered! E.g., if a canal worker noticed a box with puppies gathered around it, DO NOT write that the worker counted 11 puppies or saw them stuck inside. Keep Phase 1 (Finder observation: "a worker noticed a cardboard box sitting in the dirt. Puppies were gathered around it.") and Phase 2 (Rescuer arrival & exact count: "The rescue team that arrived found 11 of them, many still stuck inside the box.") chronologically distinct.
   - INTERMEDIATE CARE BRIDGE: Never skip the intake/medical stabilization step before foster care. E.g.: Found dehydrated/hungry -> taken in for medical care & regular meals -> moved to foster homes where they are now thriving.
   - GOLD DUST PARTICIPATORY CTA: When the source names the animals (especially cute or themed names like River, Brooks, Dewdrop, Kai, etc.):
     The CTA MUST list the names and ask: "Meet River, Brooks, Dewdrop, Misty, Bay, Kai, Hudson, Wells, Banks, Nile and Hydro. Which name is your favorite? 🐶" (or "Which one would you take home?"). This produces 10x-50x more comments than generic questions because anyone can answer in 2 seconds!
   - DOUBLE QUOTE UTILIZATION: Extract and use both the intake condition quote ("The puppies were hot, hungry and thirsty") and the tactile emotional quote ("You can hold them like babies").
   - SOURCE ATTRIBUTION STANDARD: When the story is reported by The Dodo, always attribute "Story via The Dodo" (or "Story via The Dodo, [Shelter Name]").
   - NEVER invent animal motives/feelings ("wanted", "determined", "knew", "meant everything"), personality ("patiently waiting", "quiet presence"), crowd reactions ("left them speechless", "animal lovers across the country"), or adopter promises ("lifelong devotion", "a life filled with love").
   - NEVER call foster or pending-treatment care a "forever home" or imply adoption is finished when adoptionComplete is false.
   - NEVER describe a chained dog attacked by another dog as "a fight".
   - NEVER alter text inside quotation marks — keep verified quotes 100% verbatim on their own standalone line.
   - Include named people and their specific real roles (e.g., Maria P., manager and president; Levi, Army Specialist at Fort Bragg; Liz, owner).
6. 9-LINE ALGORITHMIC BLUEPRINT FOR STOLEN / CRISIS / LOST PET STORIES:
   - Line 1: Hook = Incident + Loss (No animal name, no ending spoiler, pre-empts victim-blaming: "Her family stepped inside to pick up food. When they came back, the back window was smashed and Pepper was gone. 💔").
   - Line 2: Stakes (Why every hour counts: "Pepper is a 9-year-old French Bulldog who needs eye medication three times a day. She had an appointment with her eye specialist that day.").
   - Line 3: Owner Plea ("Her owner, Liz, begged whoever took her: leave her at a shelter or a vet, and no questions asked.").
   - Line 4: Crisis Escalation (STANDS ALONE ON ONE LINE): "Instead, Pepper was sold on Facebook Marketplace."
   - Line 5: Sudden Pivot (STANDS ALONE): "The person who bought her saw the family’s appeals online and called Liz."
   - Line 6: Emotional Climax: "Liz held Pepper in her arms and sobbed with relief."
   - Line 7: Single Functional Quote (Verbatim gratitude to community sharers): "“I’m so grateful for the thousands of people who shared our story,” she said."
   - Line 8: Warm Reassurance: "Pepper is home now, with her bonded buddy, Olive. 🐶"
   - Line 9: Story-Learned CTA (NO engagement bait): "Have you ever shared a missing pet post? Sometimes that one share is what brings them home. 🐾"
   - Line 10: Real Source Line: "Story via WBNS 10TV" (NEVER placeholder like "[điền tên nguồn thật]" or "None specified").
7. PRE-EMPTIVE VICTIM-BLAMING SHIELD:
   - Whenever an animal is stolen from a car or yard, immediately frame the situation to neutralize toxic comments ("stepped inside to pick up food" explains why the dog was left briefly, "back window smashed" proves it was a criminal break-in).
8. STRICT BAN ON ENGAGEMENT BAIT:
   - NEVER write "Share this", "Please share", "Tag someone", "Comment below", "Hit like". Facebook severely penalizes engagement bait with up to 70% distribution reduction. Use conversational, story-learned questions.
9. Banned AI Slop List (ZERO tolerance): remarkable, remarkably, carefully, inseparable, forever home, kind adopter, wonderful, meant everything, painful past, uncertain future, quiet presence, resilient, warmly, rallied, journey, heartwarming, unbroken, devotion, animal lovers, across the country, never expected, of course, tugged at heartstrings, little did he know, changed everything, stopped them in their tracks, left them speechless, modifying, fashioned, rescued from neglect, touched thousands, a life filled with love, patiently waiting, heart sank, hearts sank, their heart sank, tears in their eyes, tears welled up, recognized her, soft blankets, relief washed over, sick to their stomach.`;

function sanitizeFacebookSourceText(raw: string): string {
  if (!raw) return "";
  return raw
    // Convert Facebook emoji markdown links like [💛](https://static.xx.fbcdn.net/...) to plain emoji 💛
    .replace(/\[([^\]]+)\]\(https?:\/\/static\.xx\.fbcdn\.net\/images\/emoji\.php[^)]*\)/gi, "$1")
    // Convert standard markdown links [text](url) to text if url is fbcdn
    .replace(/\[([^\]]+)\]\(https?:\/\/[^)]*fbcdn\.net[^)]*\)/gi, "$1")
    // Remove HTML entity spaces
    .replace(/&#x20;|&nbsp;/gi, " ")
    // Remove trailing markdown line-continuation backslashes at end of lines
    .replace(/\\\s*$/gm, "")
    // Remove standalone dash separator lines ("-")
    .replace(/^\s*-\s*$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function buildSourceBundleText(
  sources: SourceInputItem[],
  sourceAttribution: string,
  editorNotes: string,
  webResults: WebSearchResult[]
): string {
  const userSources = sources
    .filter((s) => s.content.trim())
    .map(
      (s, idx) =>
        `--- USER SOURCE ${idx + 1} (${s.label || `Source ${idx + 1}`}) ---\n${sanitizeFacebookSourceText(
          s.content
        )}`
    )
    .join("\n\n");

  const externalBlock =
    webResults.length > 0
      ? webResults
          .map(
            (r, idx) =>
              `--- EXTERNAL WEBSITE ${idx + 1}: ${r.source} (${r.url}) ---\nTitle: ${r.title}\nSnippet: ${r.snippet}${
                r.articleExcerpt ? `\nArticle Excerpt:\n${r.articleExcerpt.slice(0, 750)}` : ""
              }`
          )
          .join("\n\n")
      : "No additional external website excerpts fetched.";

  return `${userSources || "No raw source text pasted by user."}

USER SOURCE ATTRIBUTION OVERRIDE: ${sourceAttribution.trim() || "None specified (infer verified shelter/organization)"}
EDITOR NOTES / VERIFIED QUOTE LOCK: ${editorNotes.trim() || "None"}

EXTERNAL 3-WEBSITE VERIFICATION SOURCES:
${externalBlock}`;
}

async function runStep1FactExtraction(params: {
  sourceBundleText: string;
  requestedDepth: string;
  preferredModel: CaptionModelId;
}): Promise<{ factModule: FactVerificationModule; modelUsed: string }> {
  const prompt = `STEP 1 — VERIFIED FACT LEDGER & QUOTE EXTRACTION
Extract strictly verified facts from the sources below so writers can craft high-engagement captions with zero hallucinations.

${params.sourceBundleText}

INSTRUCTIONS:
1. Build a numbered fact ledger (F1, F2, ...). Each entry:
   - field: (Animal/Person Name, Age, Breed, Location, Organization, Circumstances, Golden Moment, Medical Condition, Foster Status, Adoption Status, Outcome, Source Attribution)
   - claim:
     * Preserve exact WHO-DID-WHAT attribution, physical placement, duration/condition, care tense, and every named person + title/rank/location as Confidence A facts.
     * SPECIAL RULE FOR SHELTER ADOPTION POSTS (posts with 🏠 / 📍 / ⭐️ Kennel # or adoption fee waived): Preserve the shelter's sensory contrast ("Among the barking, the footsteps, and all the commotion of shelter life, 12-year-old Mildred closes her eyes and drifts off to sleep"), the staccato dream sequence ("It’s hard not to wonder what she might be dreaming about. Perhaps a quiet home. A soft bed. A slow walk. Someone who will be there when she wakes up."), the emotional bridge ("At this stage in her life, Mildred deserves that."), the FULL personality reassurance ("She can be a bit reserved at first, but with the right family, she will settle in and thank them with so much love. Open to meeting dog-savvy kids and other lowkey pups."), the exact fee waiver ("thanks to @freshpet, her adoption fee is waived"), and the structured contact info ("🏠 The Pennsylvania SPCA / 📍 350 E Erie Ave., Philadelphia, PA 19134 / ⭐️ Kennel #3079") all as Confidence "A" ("VERIFIED") facts! Never classify a shelter's own adoption description or dream sequence as Confidence C.
   - confidence: "A" = corroborated by >=2 sources OR direct shelter statement; "B" = single source only; "C" = unverified third-party speculation.
   - status: "VERIFIED" | "UNVERIFIED" | "CONTRADICTED" | "INFERENCE"
2. Extract QUOTES (Q1, Q2, ...):
   - ONLY extract quotes if the source text contains actual spoken/written quotes enclosed in quotation marks ("..." or “...”) or a physical handwritten note.
   - If the source is a direct shelter adoption post with NO quotation marks in the original text, return an empty array \`quotes: []\`.
3. For originalChannel: ALWAYS set the originating animal rescue/shelter/sanctuary named in the text (e.g., "The Pennsylvania SPCA", "C.A.R.E. Sanctuary", "NAWS Humane Society") rather than a media aggregator ("The Dodo", "People", "Newsweek") unless no shelter/rescue is named.
4. Extract statusLedger:
   - outcomeStatus MUST be one of: "ADOPTION_COMPLETED" | "FOSTER_PLACEMENT" | "FOSTER_TO_ADOPT" | "ADOPTION_PENDING_TREATMENT" | "OUTCOME_NOT_CONFIRMED"
   - If foster OR treatment/procedures (vaccinations, spay/neuter, microchipping) are pending before adoption becomes official, adoptionComplete MUST be false.
   - If the animal is still waiting at the shelter for adoption (e.g., Shelter Adoption Appeal with Kennel #), use "OUTCOME_NOT_CONFIRMED" and adoptionComplete = false.
5. List CONFLICTS between sources and key items in userMustVerify.`;

  const res = await callGeminiJsonWithFallback<FactVerificationModule>({
    prompt,
    systemInstruction: PV_WRITER_SYSTEM_ROLE,
    responseSchema: FACT_MODULE_SCHEMA,
    temperature: 0.2,
    requestedDepth: params.requestedDepth,
    preferredModel: params.preferredModel,
  });

  const validOutcomes = new Set([
    "ADOPTION_COMPLETED",
    "FOSTER_PLACEMENT",
    "FOSTER_TO_ADOPT",
    "ADOPTION_PENDING_TREATMENT",
    "OUTCOME_NOT_CONFIRMED",
  ]);
  if (!validOutcomes.has(res.data.statusLedger?.outcomeStatus)) {
    res.data.statusLedger.outcomeStatus = res.data.statusLedger?.adoptionComplete
      ? "ADOPTION_COMPLETED"
      : "OUTCOME_NOT_CONFIRMED";
  }

  return { factModule: res.data, modelUsed: res.modelUsed };
}

async function generateHighEngagementCaptions(params: {
  factModule: FactVerificationModule;
  primarySourceText: string;
  lengthTarget: LengthTarget;
  editorialMode?: string;
  sourceAttribution: string;
  requestedDepth: string;
  preferredModel: CaptionModelId;
}): Promise<{ result: CaptionGenerationResult; modelUsed: string }> {
  const {
    factModule,
    primarySourceText,
    lengthTarget,
    editorialMode = "dual",
    sourceAttribution,
    requestedDepth,
    preferredModel,
  } = params;
  const bounds = getLengthRangeBounds(lengthTarget);

  const lockedFacts = factModule.ledger.filter(
    (f) => f.confidence === "A" || f.confidence === "B"
  );
  const validIds = new Set([
    ...lockedFacts.map((f) => f.id.toUpperCase()),
    ...factModule.quotes.map((q) => q.id.toUpperCase()),
  ]);

  const targetSourceLine = sourceAttribution.trim()
    ? `Story via ${sourceAttribution.trim()}`
    : `Story via ${factModule.originalChannel || "Verified Rescue Source"}`;

  const lockedPayload = {
    originalChannel: factModule.originalChannel,
    usableFacts: lockedFacts,
    verifiedQuotes: factModule.quotes,
    statusLedger: factModule.statusLedger,
    conflicts: factModule.conflicts,
  };

  const modeDirective =
    editorialMode === "repost"
      ? `MODE OVERRIDE — 3–5 WEEK SMART REPOST TWIST (NEVER REPEAT IDENTICAL HOOKS):
   - You are refreshing a proven Top 10% viral story to repost 3–5 weeks after the original postdate at the same EST golden slot.
   - Variant "A" MUST use a fresh, distinct opening angle/hook focusing on an overlooked visual or human tension point from the verified facts (NOT the obvious default hook), and titleLines MUST swap the visual overlay angle so Facebook treats it as fresh, high-performing content without repetitive throttling.`
      : editorialMode === "standard"
      ? `MODE OVERRIDE — PUNCHY TEASER / THREAD OPENER (CRISP HOOK < 136 CHARS):
   - Keep Variant "A" tight, scannable, and cleanly within ${bounds.min}–${bounds.max} words (~95w) while keeping slot1Hook ultra-crisp (<= 136 characters) for maximum mobile "See more" CTR.`
      : `MODE — FULL HIGH-DWELL STORY (1080×1350 4:5 + TIER-1 RPM KEYWORDS):
   - Build full narrative emotional dwell-time pacing, natural Tier-1 US advertiser keywords (veterinary care, adoption, foster, shelter, community), and zero external links inside the caption.`;

  const sourceReferenceBlock = primarySourceText.trim()
    ? `\nORIGINAL PRIMARY SOURCE (FOLLOW THIS EXACT SEQUENCE, WHO-DID-WHAT & PHYSICAL PLACEMENT):\n${primarySourceText.trim().slice(0, 3500)}\n`
    : "";

  const buildGenPrompt = (rewriteFeedback?: string) => `You are the lead viral storyteller for Tier-1 Facebook pages (US, CA, UK, AU - 81.9% Women 55-75+).
${modeDirective}
TASK 1: Conduct a rigorous EDITORIAL ANGLE ANALYSIS on the source story to identify the single most optimal, viral, and high-RPM angle. Compare 3 competing angles, score each out of 10, explain why the winning angle beats the other two, and detail the viral hook mechanism that stops the thumb.
TASK 2: Fill in the EXACT 7-SLOT STORYTELLING TEMPLATE for the MASTER CAPTION implementing this winning angle (ID: "A" as the Supreme Master Caption) + 2 calibrated alternatives ("B", "C") + Canva TOBI 1080×1350 image title + First Comment strategy ("firstComment"). Every slot must stay 100% faithful to the Original Primary Source timeline and the Verified Fact Table.
${rewriteFeedback ? `\n⚠️ CRITICAL FIX REQUIRED — CORRECT THESE VIOLATIONS ON REWRITE:\n${rewriteFeedback}\n` : ""}
FIRST COMMENT STRATEGY (POPULATE "firstComment"):
- Write 1 short, warm, authentic First Comment (1–2 crisp sentences, English, matching the story) designed to boost early comment velocity right after publishing: e.g., a helpful shelter care update, warm behind-the-scenes nuance from verified facts, or a natural community prompt (you may suggest an optional gentle follow-up note without fake hype). Never put spam phrases ("click here", "DM me").
VERIFIED FACT TABLE (Confidence A & B ONLY):
${JSON.stringify(lockedPayload, null, 2)}
${sourceReferenceBlock}
1. STEP 0 — CLASSIFY THE STORY ARCHETYPE FIRST (NEVER USE ONE FORMULA FOR ALL STORIES!):
   Before choosing a hook, information density, quote, or CTA, identify which of the 6 Storytelling Archetypes this story belongs to and populate optimalAngle.archetypeBlueprint (in Vietnamese for UI display):
   - ARCHETYPE A: "GROOMING_TRANSFORMATION" (Cứu hộ Lột xác / Cạo lông giải cứu — e.g. matted stray dog Jin hiding under a car in extreme heat):
     * Hook Strategy: Open with the physical crisis scene (a tiny dog hiding under a parked car in blistering heat, weighed down by a mountain of matted fur) without copying the verbatim quote.
     * Name Introduction Rule: Introduce the dog's name ("Jin") naturally in Slot 2 when rescuers step in ("Rescuers gently coaxed him out and named him Jin."). NEVER call him "he/a small dog" for 3 paragraphs and then suddenly drop "JIN" in Paragraph 4!
     * Quote Anti-Echo & Brevity Rule: NEVER repeat the hook ("hiding under a car in the unbearable heat") or Slot 2 ("years of severe matting") inside the quote! Extract ONLY the single most striking 1-sentence core from the quote without clunky [...] brackets:
       e.g., “His fur was so matted we couldn’t even tell if he was a boy or a girl,” rescuers shared.
     * Natural Vocabulary & Mandatory Reveal Twist: NEVER use cold, robotic clinical phrases like "razor hair removal" — write "shaved off his heavy, matted fur" or "had all his matted fur shaved off". And ALWAYS include the BEFORE-AND-AFTER VISUAL TWIST (how he looked right after being shaved: "Once the heavy mats were shaved off, a tiny, bright-eyed white pup emerged — completely unrecognizable, relieved, and finally able to move freely. 🐾") instead of just saying "now thriving"!
     * Archetype-Aligned CTA: Ask about rescuing or seeing a neglected stray transform ("Have you ever seen a rescued stray transform after getting the care they needed? 🐶"). NEVER ask "taken in an animal someone else couldn’t keep?" for a street stray!
   - ARCHETYPE B: "RETURNED_SURRENDERED_PET" (Thú cưng bị trả lại / Chủ cũ bất khả kháng — e.g. Shelly returned in exact same box, C.A.R.E. driveway note, 14yo Bonnie):
     * Hook Strategy: Visual Paradox + Time contrast ("She came back to the shelter in the exact same cardboard box she left in five years ago. 📦💔").
     * Info Density: Ground year (2020), shelter name (NAWS Humane Society), age (7-year-old), and vulnerable behavior in Slot 2.
     * Quote & Payoff: 1 merged quote block + gentle patience adoption outcome + real-life care detail ("even while treating a weepy eye").
     * Archetype-Aligned CTA: "Have you ever adopted an older cat someone else couldn’t keep? 🐱" (or "taken in an animal someone else couldn’t keep? 🐶").
   - ARCHETYPE C: "STOLEN_LOST_REUNION" (Thú cưng bị đánh cắp / thất lạc & Đoàn tụ — e.g. Pepper sold on Marketplace):
     * Hook Strategy: Sudden loss without spoiling reunion ("Her family stepped inside to pick up food. When they came back, the back window was smashed and Pepper was gone. 💔").
     * Pacing & Twist: Medical stakes (eye medication 3x/day) -> Owner's plea -> Escalation ("Instead, Pepper was sold on Facebook Marketplace.") -> Twist ("The person who bought her saw the family’s appeals online and called Liz.") -> Emotional reunion -> Community gratitude quote.
     * Archetype-Aligned CTA: "Have you ever shared a missing pet post? Sometimes that one share is what brings them home. 🐾"
   - ARCHETYPE D: "FOSTER_BOND_FAIL" (Tình bạn gắn kết / Quay lại nhận nuôi — e.g. Cheddar & foster kitten Peanut):
     * Hook Strategy: Emotional reaction to separation ("When their foster kitten returned to the shelter, the family cat wouldn’t stop looking for her. 💔").
     * Payoff & CTA: Family goes back to officially adopt the foster friend -> CTA: "Have you ever kept a foster pet because your other animal fell in love with them? 🐱"
   - ARCHETYPE E: "MASS_LITTER_DISCOVERY" (Phát hiện bầy thú con bị bỏ rơi — e.g. 11 canal puppies):
     * Hook Strategy: Two-phase objective discovery (Finder noticed box & puppies -> Rescue team arrived and found 11).
     * Care Bridge & Participatory CTA: Medical care and meals -> Foster homes -> "You can hold them like babies" -> List all names and ask "Which name is your favorite? 🐶".
   - ARCHETYPE F: "SHELTER_ADOPTION_APPEAL" (Bài Gốc Trạm Cứu Hộ Kêu Gọi Nhận Nuôi — e.g. 12yo Mildred sleeping amid shelter commotion at The Pennsylvania SPCA, Kennel #3079):
     * Core Editorial Principle: Distinguish between dry information that can be restructured and LYRICAL EMOTIONAL SENTENCES that MUST be preserved verbatim! Do NOT over-paraphrase or compress a shelter's poetic opening or dream sequence.
     * Hook Preservation Rule: Preserve multi-sensory contrast layers intact ("Among the barking, the footsteps, and all the commotion of shelter life, 12-year-old Mildred closes her eyes and drifts off to sleep. 🐾"). Do NOT flatten "the barking, the footsteps, and all the commotion" into "barking and shelter commotion" or insert weak filler words like "simply".
     * Staccato Dream Pacing Rule: Preserve short, deliberate period-separated fragments ("It’s hard not to wonder what she might be dreaming about. Perhaps a quiet home. A soft bed. A slow walk. Someone who will be there when she wakes up."). NEVER merge these short emotional beats into a single comma-separated sentence!
     * Emotional Bridge Preservation: NEVER delete the pivotal 10-word emotional bridge ("At this stage in her life, Mildred deserves that."). Keep it as its own standalone paragraph right after the dream sequence!
     * Persuasive Personality Reassurance: Never state a shelter pet's hesitation ("She can be a bit reserved at first") without immediately pairing it with the shelter's positive reassurance ("but with the right family, she will settle in and thank them with so much love. She is open to meeting dog-savvy kids and other lowkey pups. And thanks to @freshpet, her adoption fee is waived."). NEVER write "completely waived" (source only says "waived").
     * Adoption-Driven CTA & Structured Action Footer:
       - CTA must serve the goal of getting the animal adopted ("Could you give Mildred the golden years she deserves? 💛" or "Could you give this sweet senior the peaceful home she’s been dreaming of? 💛"), NOT a generic past-tense memory question.
       - NEVER stuff a street address inside narrative prose ("waiting at 350 E Erie Ave."). Instead, place the shelter name, address, and Kennel # in a clean, copy-ready structured block in slot6NextStep:
         "🏠 The Pennsylvania SPCA\n📍 350 E Erie Ave., Philadelphia, PA 19134\n⭐️ Kennel #3079"

2. Fill the Adaptive 7-SLOT TEMPLATE for 3 Variants ("A" Supreme Archetype-Calibrated Master Caption, "B" Visual Scene-First, "C" Contrast & Heart) matching the chosen Story Archetype:
   - slot1Hook (~65–125 chars): Crafted strictly according to the chosen Story Archetype's Hook Strategy above. Zero ending spoilers, zero cold "it" pronouns, zero phrases copied verbatim from slot4VerbatimQuote!
   - slot2Discovery (2–4 short, punchy sentences): Ground the exact context, introduce the animal's name early, or for SHELTER_ADOPTION_APPEAL preserve the staccato dream sequence ("It’s hard not to wonder what she might be dreaming about. Perhaps a quiet home. A soft bed. A slow walk. Someone who will be there when she wakes up.").
   - slot3QuoteSetup:
     * LEAVE EMPTY ("") when using smooth post-quote inline attribution in slot4VerbatimQuote.
     * For SHELTER_ADOPTION_APPEAL, use slot3QuoteSetup for the standalone emotional bridge ("At this stage in her life, Mildred deserves that.").
     * Or populate slot3QuoteSetup (ending with ":") when introducing a physical handwritten note (e.g. "Taped to the top was a note:").
   - slot4VerbatimQuote:
     * Pick the SINGLE sharpest, most emotional core of the quote (10–24 words) with zero Hook/Slot2 repetition and zero clunky [...] bracket chains!
     * For SHELTER_ADOPTION_APPEAL where the entire post is written by the shelter, place the persuasive personality + adoption reassurance paragraph here ("She can be a bit reserved at first, but with the right family, she will settle in and thank them with so much love. She is open to meeting dog-savvy kids and other lowkey pups. And thanks to @freshpet, her adoption fee is waived.").
   - slot5EmotionalTurn (1–2 crisp spoken sentences + Archetype Reveal Twist + 1 subtle emoji like 🐾):
     * For GROOMING_TRANSFORMATION (Jin): Use natural phrasing ("shaved off his heavy, matted fur") and describe the BEFORE/AFTER VISUAL REVEAL ("Once the heavy mats were shaved off, a tiny, bright-eyed white pup emerged — unrecognizable, relieved, and finally able to move freely. 🐾").
     * For RETURNED_SURRENDERED_PET (Shelly): "But with gentle patience, Shelly slowly came out of her shell. Weeks later, a woman named Natalie adopted her, and she’s now getting all the cuddles she deserves, even while treating a weepy eye. 🐾"
     * For SHELTER_ADOPTION_APPEAL (Mildred): Can either be "Mildred’s golden years deserve to be just that. Golden. 💛" (or leave empty if folded into the CTA "Could you give Mildred the golden years she deserves? 💛").
   - slot6NextStep (0–1 warm closing beat or Structured Shelter Footer before the CTA):
     * For SHELTER_ADOPTION_APPEAL: Put the structured shelter contact block here: "🏠 The Pennsylvania SPCA\n📍 350 E Erie Ave., Philadelphia, PA 19134\n⭐️ Kennel #3079".
     * Otherwise leave empty ("") if the resolution is already complete in slot5.
   - slot7Cta (1 short, natural spoken question with contractions, <= 18 words + 1 subtle emoji like 🐶, 🐱, or 💛):
     * MUST match the exact Story Archetype (Adoption-focused "Could you give Mildred the golden years she deserves? 💛" for Shelter Appeals vs. Stray Transformation vs. Returned Pet vs. Missing Pet vs. Foster Bond vs. Named Litter)!
   - factIdsUsed: array of all Fact/Quote IDs cited from usableFacts/verifiedQuotes.
   - Word Count Target (${bounds.label}): assembled total (all slots + "${targetSourceLine}") should feel tight, spoken, and cleanly within ${bounds.min}–${bounds.max} words (Gold Standard benchmarks sit at 123–145w), 0 hashtags, 0 external links, balanced curly quotes “...”.
   - Zero AI Clichés / Clinical Terms / Cold Pronouns: NEVER use "razor hair removal", NEVER write "completely waived", NEVER flatten staccato dream fragments into a comma list, NEVER drop an unintroduced pet name in Paragraph 4, NEVER repeat the same phrase in both prose and quote, NEVER use "it" for a pet, and NEVER use: remarkable, carefully, inseparable, forever home, wonderful, meant everything, painful past, uncertain future, quiet presence, resilient, warmly, rallied, journey, heartwarming, unbroken, devotion, tugged at heartstrings, changed everything, left them speechless, modifying, wanted, determined, promised, believed, insisted, heart sank, hearts sank, tears in their eyes.

3. Scroll-Stopping Canva Image Title (titleLines + 3 calibrated titleOptions):
   - CRITICAL IMAGE TITLE RULES (LEARNED FROM EDITORIAL AUDIT):
     * RULE A — EMOTION OVER NEWS BULLETIN: Never write a dry, descriptive news-bulletin title. Anchor the emotional bond, longing, or turning point so viewers stop scrolling.
     * RULE B — ZERO SPLIT-VERB ENJAMBMENT (NGẮT DÒNG ĐÚNG NHỊP): Each line MUST be a complete grammatical phrase! NEVER leave an auxiliary/helping verb ("KEPT", "WOULDN'T", "COULDN'T", "STOP") at the end of Line 2 while the main verb ("SEARCHING", "LOOKING") drops to Line 3 (e.g. NEVER write "THE FAMILY CAT KEPT" / "SEARCHING"). Instead, keep the subject on Line 2 ("HER CAT FRIEND" or "THE FAMILY CAT") and the full verb phrase on Line 3 ("KEPT LOOKING FOR HER" or "WOULDN'T STOP SEARCHING").
     * RULE C — ZERO UNVERIFIED HYPER-SPECIFICITY: Never add unverified specifics like "SEARCHING EVERY ROOM" if the source/caption only states the animal kept searching/looking for her! Only use 100% verified actions.
     * RULE D — MOBILE FONT READABILITY: Keep lines short and punchy (12–22 chars/line for 3-line titles, or 18–26 chars/line for 2-line pivot titles) so the text renders large and legible on mobile feeds. Never spoil the happy ending adoption!
   - Populate "titleOptions" with 3 distinct, high-scoring options (and set "titleLines" to Option 1's lines):
     * Option 1 (id: "T1", styleName: "Storytelling & Đồng nhất (Đề xuất ★)", score: 9.6):
       3 short lines (12–22 chars/line), warm storytelling, natural line-break rhythm, 100% faithful to caption.
       Example (Foster Kitten & Cat): ["FOSTER KITTEN RETURNED", "HER CAT FRIEND", "KEPT LOOKING FOR HER"]
       Example (Shelly & Same Box): ["RETURNED AFTER 5 YEARS", "IN THE EXACT SAME BOX", "SHE LEFT IN AS A KITTEN"]
     * Option 2 (id: "T2", styleName: "Tò mò & Bước ngoặt (Curiosity Gap)", score: 9.4):
       Creates a strong curiosity gap or turning point so viewers want to read the caption to see what happened next.
       Example 3-line: ["THE KITTEN WAS RETURNED", "BUT ONE CAT", "COULDN'T STOP LOOKING"]
       (Or 2-line pivot: ["HE KEPT LOOKING FOR HER", "SO THE FAMILY WENT BACK"])
       In "bestForMedia" (Vietnamese), note when this option works best (e.g., "Hợp nhất khi ảnh có cả 2 nhân vật hoặc tạo tò mò về bước ngoặt").
     * Option 3 (id: "T3", styleName: "Nhấn hành động & Gọn Mobile (Action Focus)", score: 9.1):
       Emphasizes the persistent emotional behavior in 2 or 3 ultra-clean lines.
       Example: ["FOSTER KITTEN RETURNED", "THE FAMILY CAT", "WOULDN'T STOP SEARCHING"]`;

  const stage2 = await callGeminiJsonWithFallback<any>({
    prompt: buildGenPrompt(),
    systemInstruction: PV_WRITER_SYSTEM_ROLE,
    responseSchema: GENERATE_SCHEMA,
    temperature: 0.65,
    requestedDepth,
    preferredModel,
  });

  const buildAndAudit = (rawData: any): { variants: CaptionVariant[]; failures: string[] } => {
    const failures: string[] = [];
    const isShelterAppeal =
      rawData?.optimalAngle?.archetypeBlueprint?.archetypeId === "SHELTER_ADOPTION_APPEAL" ||
      /🏠|📍|\bkennel\s*#\d+|\badoption fee is waived\b/i.test(primarySourceText);

    const built: CaptionVariant[] = (rawData.variants || []).slice(0, 3).map((v: any, idx: number) => {
      const id = (v.id === "A" || v.id === "B" || v.id === "C" ? v.id : ["A", "B", "C"][idx]) as "A" | "B" | "C";
      const usedIds: string[] = Array.isArray(v.factIdsUsed) && v.factIdsUsed.length > 0
        ? v.factIdsUsed.map((x: any) => String(x))
        : lockedFacts.slice(0, 2).map((f) => f.id);

      const rawQuoteSlot = String(v.slot4VerbatimQuote || "").trim();
      let formattedQuote = "";
      if (rawQuoteSlot) {
        if (isShelterAppeal && !/^[“"]/.test(rawQuoteSlot)) {
          // For Shelter Adoption Appeals, slot4 holds the unquoted personality & adoption reassurance paragraph
          formattedQuote = normalizeQuoteTypography(
            rawQuoteSlot.replace(/\bbut we know that with\b/gi, "but with").replace(/\bour friends at\s+/gi, "")
          );
        } else if (factModule.quotes.length === 0 && !/^[“"]/.test(rawQuoteSlot)) {
          formattedQuote = normalizeQuoteTypography(rawQuoteSlot);
        } else if (/^[“"].+[”"],?\s+[a-zA-Z]/.test(rawQuoteSlot)) {
          // Already contains inline speaker attribution after closing quote
          formattedQuote = normalizeQuoteTypography(rawQuoteSlot);
        } else {
          const stripped = rawQuoteSlot.replace(/^[“"]+|[”"]+$/g, "").trim();
          formattedQuote = stripped ? `“${stripped}”` : "";
        }
      }

      const rawSlots = [
        v.slot2Discovery,
        v.slot3QuoteSetup,
        formattedQuote,
        v.slot5EmotionalTurn,
        v.slot6NextStep,
      ]
        .map((t: any) => normalizeQuoteTypography(String(t || "").trim()))
        .filter((t: string) => Boolean(t) && !/^story via\b/i.test(t));

      const sentences = rawSlots.map((text) => ({
        text,
        factIds: usedIds,
        paragraphBreakAfter: true,
      }));

      const hookText = normalizeQuoteTypography(String(v.slot1Hook || "").trim());
      const ctaText = normalizeQuoteTypography(String(v.slot7Cta || "").trim());

      const assembled = assembleCaptionText({
        hook: hookText,
        sentences,
        cta: ctaText,
        sourceLine: targetSourceLine,
      });

      const audit = runCaptionQualityAudit({
        hook: hookText,
        cta: ctaText,
        fullText: assembled.fullText,
        factModule,
        primarySourceText,
      });

      const hasValidFactRef = usedIds.some((fid) => validIds.has(String(fid).toUpperCase()));
      if (!hasValidFactRef || sentences.length < 2) {
        failures.push(`Variant ${id}: missing valid Fact ID citations or empty story slots.`);
      }
      if (!audit.checks[0].passed) {
        failures.push(`Variant ${id}: banned/motive/pronoun error (${audit.blacklistHits.join(", ")}).`);
      }
      if (!audit.checks[1].passed) {
        failures.push(`Variant ${id}: ${audit.checks[1].detail}.`);
      }
      if (!audit.checks[2].passed) {
        failures.push(`Variant ${id}: ${audit.checks[2].detail}.`);
      }
      if (!isShelterAppeal && factModule.quotes.length > 0 && !audit.checks[3].passed) {
        const sortedQuotes = [...factModule.quotes].sort((a, b) => a.text.length - b.text.length);
        const preferredQuote = sortedQuotes[0].text.replace(/[“”"]/g, "").trim();
        failures.push(
          `Variant ${id}: slot4VerbatimQuote must use balanced curly quotes “${preferredQuote}” on its own line.`
        );
      }
      if (!audit.checks[4].passed) {
        failures.push(`Variant ${id}: ${audit.checks[4].detail}.`);
      }
      if (!audit.checks[5].passed) {
        failures.push(`Variant ${id}: CTA error -> ${audit.checks[5].detail} (must be <= 18 words, on-topic, zero bait).`);
      }
      if (!isShelterAppeal && audit.overlapPhrases && audit.overlapPhrases.length > 0) {
        failures.push(
          `Variant ${id}: UNORIGINAL CONTENT RISK — copied >=5 consecutive non-quote words from source: ${audit.overlapPhrases
            .slice(0, 4)
            .map((p) => `"${p}"`)
            .join(", ")}. Paraphrase using Tell-a-Friend phrasing so <=4 consecutive words match the source.`
        );
      }
      if (/\b(in our care|under our care|our team|our staff|we will finalize)\b/i.test(assembled.fullText)) {
        failures.push(`Variant ${id}: uses first-person shelter voice ("our care"/"we will"). Rewrite in third-person ("the shelter's care", "staff").`);
      }
      if (/\buntil they saw a note\b|\bcould(?:n't| not) believe\b/i.test(hookText)) {
        failures.push(`Variant ${id}: hook uses clickbait or spoils causality. Keep a clean unresolved curiosity gap.`);
      }
      if (/chewed|tore/i.test(primarySourceText) && !/\b(chewed|tore|removed)\b/i.test(assembled.fullText)) {
        failures.push(`Variant ${id}: slot2Discovery omitted the core visual reveal (removing/chewing the matching toy ear).`);
      }
      if (/\bexplaining why the puppies were there\b/i.test(assembled.fullText)) {
        failures.push(`Variant ${id}: remove redundant filler "explaining why the puppies were there" before the note.`);
      }
      if (/\b(?:their )?heart(?:s)? sank\b/i.test(assembled.fullText) && !/heart(?:s)? sank/i.test(primarySourceText)) {
        failures.push(`Variant ${id}: contains fabricated emotional phrase "heart sank" not in source. Use objective action ("noticed a cardboard box").`);
      }
      if (/\b(11|eleven)\b/i.test(hookText) && /rescue team/i.test(primarySourceText)) {
        failures.push(`Variant ${id}: hook conflates the finder's discovery with the arriving rescue team's count. Separate into Phase 1 (worker noticed box & pups) and Phase 2 (rescue team found 11).`);
      }
      if (/River.*Brooks.*Dewdrop/i.test(primarySourceText) && !/River/i.test(assembled.fullText)) {
        failures.push(`Variant ${id}: omitted puppy names in CTA. List the names and ask "Which name is your favorite? 🐶".`);
      }
      if (/\b(held in (?:her|their) arms|sobbed with relief|safe at home|is home now)\b/i.test(hookText)) {
        failures.push(`Variant ${id}: hook spoils the ending (revealing reunion/holding dog early). Keep the resolution in the climax.`);
      }
      if (/Facebook Marketplace/i.test(primarySourceText) && !/Facebook Marketplace|Marketplace/i.test(assembled.fullText)) {
        failures.push(`Variant ${id}: missing crucial escalation: "Instead, [Pet] was sold on Facebook Marketplace." on its own line.`);
      }
      if (/\b(share this|please share|tag someone|tag a friend|comment below)\b/i.test(ctaText)) {
        failures.push(`Variant ${id}: CTA contains engagement bait. Rephrase as a natural story-learned question without asking to share.`);
      }
      const minAllow = lengthTarget === "standard" ? bounds.min - 20 : bounds.min - 15;
      const maxAllow = isShelterAppeal ? bounds.max + 30 : bounds.max + 15;
      if (assembled.wordCount < minAllow || assembled.wordCount > maxAllow) {
        failures.push(
          `Variant ${id}: word count ${assembled.wordCount} outside target ${minAllow}-${maxAllow}.`
        );
      }

      return {
        id,
        hookType: v.hookType || (id === "A" ? "Curiosity-Gap" : id === "B" ? "Visual Scene-First" : "Contrast & Heart"),
        whyItWorks: v.whyItWorks || "",
        hook: hookText,
        sentences,
        cta: ctaText,
        sourceLine: targetSourceLine,
        fullText: assembled.fullText,
        bodyOnlyText: assembled.bodyOnlyText,
        audit,
      };
    });

    const rawTitleLines: string[] = (rawData.titleLines || []).slice(0, 3).map((l: string) => String(l || "").toUpperCase());
    const titleAudit = auditCanvaTitleLines(rawTitleLines, primarySourceText);
    if (!titleAudit.rhythmPassed) {
      failures.push(`Canva Title rhythm error: ${titleAudit.rhythmDetail}. Keep the subject on Line 2 and the complete verb phrase (e.g. "KEPT LOOKING FOR HER" or "WOULDN'T STOP SEARCHING") together on Line 3.`);
    }
    if (!titleAudit.factPassed) {
      failures.push(`Canva Title unverified specificity error: ${titleAudit.factDetail}.`);
    }

    return { variants: built, failures };
  };

  let { variants, failures } = buildAndAudit(stage2.data);
  let activeData = stage2.data;
  let finalModel = stage2.modelUsed;
  let rewriteTriggered = false;

  if (failures.length > 0) {
    rewriteTriggered = true;
    const stage3 = await callGeminiJsonWithFallback<any>({
      prompt: buildGenPrompt(failures.join("\n")),
      systemInstruction: PV_WRITER_SYSTEM_ROLE,
      responseSchema: GENERATE_SCHEMA,
      temperature: 0.25,
      requestedDepth: "LOW",
      preferredModel,
    });
    const retried = buildAndAudit(stage3.data);
    variants = retried.variants;
    activeData = stage3.data;
    finalModel = stage3.modelUsed;
  }

  const isShelterAppealFinal =
    activeData?.optimalAngle?.archetypeBlueprint?.archetypeId === "SHELTER_ADOPTION_APPEAL" ||
    /🏠|📍|\bkennel\s*#\d+|\badoption fee is waived\b/i.test(primarySourceText);

  // Deterministic post-Stage-3 targeted scrub: guarantee 0 >=5-word non-quote source overlaps on generated variants
  if (!isShelterAppealFinal && primarySourceText.trim()) {
    const slotRewriteSchema = {
      type: Type.OBJECT,
      properties: {
        hook: { type: Type.STRING },
        bodyParagraphs: { type: Type.ARRAY, items: { type: Type.STRING } },
        cta: { type: Type.STRING },
      },
      required: ["hook", "bodyParagraphs", "cta"],
    };

    for (let vIdx = 0; vIdx < variants.length; vIdx++) {
      let currentVar = variants[vIdx];
      let attempt = 0;
      while (
        currentVar.audit.overlapPhrases &&
        currentVar.audit.overlapPhrases.length > 0 &&
        attempt < 2
      ) {
        attempt++;
        rewriteTriggered = true;
        const offending = currentVar.audit.overlapPhrases;
        const scrubPrompt = `ANTI-UNORIGINAL CONTENT TARGETED SCRUB (PASS ${attempt})
Your ONLY job is to paraphrase the offending >=5-word prose overlaps in Variant ${currentVar.id} so ZERO non-quote phrases copy >=5 consecutive words from the ORIGINAL SOURCE.

FORBIDDEN OVERLAP PHRASES CURRENTLY DETECTED (YOU MUST REWRITE EVERY SINGLE ONE USING COMPLETELY DIFFERENT SYNTAX & WORDING):
${offending.map((p, idx) => `${idx + 1}. "${p}"`).join("\n")}

STRICT RULES:
1. Never leave 5 consecutive words matching the ORIGINAL SOURCE in hook, bodyParagraphs, or cta. Change sentence structure (active <-> passive, swap verbs/nouns/order, use conversational Tell-a-Friend phrasing).
2. Keep any quoted words inside “...” 100% VERBATIM on their own element in bodyParagraphs.
3. Keep exact word count (~${bounds.min}–${bounds.max} words), facts, names, chronological order, and CTA intent intact. Do NOT add banned AI clichés ("heartwarming", "forever home", "inseparable", "remarkable", "journey").
4. Return "hook" (1–2 crisp lines, no spoiler), "bodyParagraphs" (each paragraph as a separate array item; exclude hook, cta, and "Story via ..." line), and "cta" (1 short conversational question <=18 words).

ORIGINAL SOURCE (DO NOT COPY PHRASES FROM HERE):
${primarySourceText.slice(0, 2600)}

CURRENT VARIANT ${currentVar.id}:
HOOK: ${currentVar.hook}
BODY PARAGRAPHS:
${currentVar.sentences.map((s, i) => `[${i + 1}] ${s.text}`).join("\n")}
CTA: ${currentVar.cta}`;

        try {
          const scrubbed = await callGeminiJsonWithFallback<{
            hook: string;
            bodyParagraphs: string[];
            cta: string;
          }>({
            prompt: scrubPrompt,
            systemInstruction: PV_WRITER_SYSTEM_ROLE,
            responseSchema: slotRewriteSchema,
            temperature: attempt === 1 ? 0.45 : 0.65,
            requestedDepth: "LOW",
            preferredModel,
          });

          const newHook = normalizeQuoteTypography(String(scrubbed.data.hook || currentVar.hook).trim());
          const newCta = normalizeQuoteTypography(String(scrubbed.data.cta || currentVar.cta).trim());
          const usedIds = currentVar.sentences[0]?.factIds || lockedFacts.slice(0, 2).map((f) => f.id);
          const cleanParas = (Array.isArray(scrubbed.data.bodyParagraphs) ? scrubbed.data.bodyParagraphs : [])
            .map((p) => normalizeQuoteTypography(String(p || "").trim()))
            .filter((p) => Boolean(p) && !/^story via\b/i.test(p) && p !== newHook && p !== newCta);

          if (cleanParas.length >= 2) {
            const newSentences = cleanParas.map((text) => ({
              text,
              factIds: usedIds,
              paragraphBreakAfter: true,
            }));
            const reassembled = assembleCaptionText({
              hook: newHook,
              sentences: newSentences,
              cta: newCta,
              sourceLine: targetSourceLine,
            });
            const reaudited = runCaptionQualityAudit({
              hook: newHook,
              cta: newCta,
              fullText: reassembled.fullText,
              factModule,
              primarySourceText,
            });
            currentVar = {
              ...currentVar,
              hook: newHook,
              sentences: newSentences,
              cta: newCta,
              fullText: reassembled.fullText,
              bodyOnlyText: reassembled.bodyOnlyText,
              audit: reaudited,
            };
            variants[vIdx] = currentVar;
            finalModel = scrubbed.modelUsed;
          } else {
            break;
          }
        } catch {
          break;
        }
      }
    }
  }

  const parsedTitleOptions: CanvaTitleOption[] = Array.isArray(activeData.titleOptions)
    ? activeData.titleOptions.slice(0, 4).map((opt: any, idx: number) => ({
        id: opt.id || `T${idx + 1}`,
        styleName: opt.styleName || `Phương án ${idx + 1}`,
        score: Number(opt.score) || 9.5 - idx * 0.2,
        lines: (Array.isArray(opt.lines) ? opt.lines : []).map((l: any) => String(l || "").toUpperCase().trim()).filter(Boolean),
        rationale: opt.rationale || "Ngắt dòng tự nhiên, chữ to rõ trên Mobile, không spoil cái kết.",
        bestForMedia: opt.bestForMedia || "Phù hợp ảnh 4:5 trên Facebook Feed",
      }))
    : [];

  const finalTitleLines =
    parsedTitleOptions[0]?.lines?.length > 0
      ? parsedTitleOptions[0].lines
      : (activeData.titleLines || []).slice(0, 3).map((l: string) => l.toUpperCase());

  if (activeData?.optimalAngle?.archetypeBlueprint?.archetypeId) {
    const rawArch = String(activeData.optimalAngle.archetypeBlueprint.archetypeId).toUpperCase().trim();
    const archMap: Record<string, string> = {
      ARCHETYPE_A: "GROOMING_TRANSFORMATION",
      ARCHETYPE_B: "RETURNED_SURRENDERED_PET",
      ARCHETYPE_C: "STOLEN_LOST_REUNION",
      ARCHETYPE_D: "FOSTER_BOND_FAIL",
      ARCHETYPE_E: "MASS_LITTER_DISCOVERY",
      ARCHETYPE_F: "SHELTER_ADOPTION_APPEAL",
    };
    if (archMap[rawArch]) {
      activeData.optimalAngle.archetypeBlueprint.archetypeId = archMap[rawArch];
    }
  }

  const monetizationSignals = analyzeMonetizationSignals(
    variants[0]?.fullText || "",
    activeData?.optimalAngle?.archetypeBlueprint?.archetypeId
  );

  return {
    modelUsed: finalModel,
    result: {
      factModule,
      category: activeData.category || "Rescue Storytelling",
      emotionalAnchor: activeData.emotionalAnchor || "",
      hookMechanism: activeData.hookMechanism || "",
      payoff: activeData.payoff || "",
      optimalAngle: activeData.optimalAngle || undefined,
      masterCaption: variants[0] || undefined,
      variants,
      titleLines: finalTitleLines,
      titleOptions: parsedTitleOptions.length > 0 ? parsedTitleOptions : undefined,
      firstComment: String(activeData.firstComment || "").trim() || undefined,
      monetizationSignals,
      rewriteTriggered,
    },
  };
}

// ============================================================
// EXPRESS SERVER ENTRYPOINT
// ============================================================
async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "3mb" }));

  app.post("/api/caption/generate", async (req, res) => {
    try {
      const {
        sources = [],
        sourceAttribution = "",
        editorNotes = "",
        lengthTarget = "standard",
        editorialMode = "dual",
        thinkingDepth = "AUTO",
        verifyExternalWeb = true,
        model = "auto",
      } = req.body as {
        sources?: SourceInputItem[];
        sourceAttribution?: string;
        editorNotes?: string;
        lengthTarget?: LengthTarget;
        editorialMode?: string;
        thinkingDepth?: string;
        verifyExternalWeb?: boolean;
        model?: CaptionModelId;
      };

      const requestedDepthMode = ["AUTO", "LOW", "HIGH", "XHIGH"].includes(
        String(thinkingDepth).toUpperCase()
      )
        ? String(thinkingDepth).toUpperCase()
        : "AUTO";
      const step1Depth = requestedDepthMode === "AUTO" ? "LOW" : requestedDepthMode;
      const step2Depth = requestedDepthMode === "AUTO" ? "LOW" : requestedDepthMode;

      const validModel: CaptionModelId = VALID_CAPTION_MODELS.has(model) ? model : "auto";

      const validSources = (Array.isArray(sources) ? sources : [])
        .filter((s) => s?.content?.trim())
        .map((s) => ({ ...s, content: sanitizeFacebookSourceText(s.content) }));
      if (validSources.length === 0) {
        res.status(400).json({
          error: "Vui lòng dán ít nhất một bài viết gốc hoặc ghi chú sự kiện để tạo caption.",
          errorCode: "INVALID_INPUT",
          retryable: false,
        });
        return;
      }

      const searchSeedText = validSources.map((s) => s.content).join("\n\n");
      const isDirectShelterPost = /🏠|📍|\bkennel\s*#\d+/i.test(searchSeedText);
      const webSearch =
        verifyExternalWeb && !isDirectShelterPost
          ? await runServerSideWebSearch(searchSeedText, sourceAttribution)
          : { queries: [], results: [] };

      const sourceBundleText = buildSourceBundleText(
        validSources,
        sourceAttribution,
        editorNotes,
        webSearch.results
      );

      const step1Out = await runStep1FactExtraction({
        sourceBundleText,
        requestedDepth: step1Depth,
        preferredModel: validModel,
      });

      const genOut = await generateHighEngagementCaptions({
        factModule: step1Out.factModule,
        primarySourceText: searchSeedText,
        lengthTarget,
        editorialMode,
        sourceAttribution,
        requestedDepth: step2Depth,
        preferredModel: validModel,
      });

      res.json({
        result: genOut.result,
        groundingLinks: webSearch.results.map((r) => ({
          uri: r.url,
          title: `${r.source}: ${r.title}`,
        })),
        searchQueries: webSearch.queries,
        requestedModel: validModel,
        modelUsed: genOut.modelUsed,
        generatedAt: new Date().toISOString(),
        searchMode: verifyExternalWeb ? "3-website-verified" : "user-sources-only",
      });
    } catch (error: any) {
      console.error("Caption generation error:", error);
      const classified = classifyGeminiError(error);
      let message = classified.rawMessage;
      let suggestion = "";

      if (
        classified.errorCode === "PERMISSION_DENIED" ||
        classified.errorCode === "API_KEY_INVALID"
      ) {
        message = "API key authentication failed (PERMISSION_DENIED / API_KEY_INVALID).";
        suggestion = "Verify GEMINI_API_KEY in Settings > Secrets.";
      } else if (classified.isResourceExhausted) {
        message = "Rate limit or quota reached (429 RESOURCE_EXHAUSTED).";
        suggestion = "Wait briefly or check your API key quota in Settings > Secrets.";
      }

      res
        .status(classified.status >= 400 && classified.status < 600 ? classified.status : 500)
        .json({
          error: message,
          errorCode: classified.errorCode,
          retryable: classified.isRetryable,
          suggestion,
        });
    }
  });

  app.post("/api/caption/hooks", async (req, res) => {
    try {
      const {
        sourceText = "",
        currentCaption = "",
        emotionalAnchor = "",
        model = "auto",
      } = req.body as {
        sourceText?: string;
        currentCaption?: string;
        emotionalAnchor?: string;
        model?: CaptionModelId;
      };

      const validModel: CaptionModelId = VALID_CAPTION_MODELS.has(model) ? model : "auto";

      const hookSchema = {
        type: Type.OBJECT,
        properties: {
          hooks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                formulaName: { type: Type.STRING },
                hookText: { type: Type.STRING },
                peakMomentUsed: { type: Type.STRING },
                predictedCtrScore: { type: Type.NUMBER },
                ctrRationale: { type: Type.STRING },
              },
              required: [
                "id",
                "formulaName",
                "hookText",
                "peakMomentUsed",
                "predictedCtrScore",
                "ctrRationale",
              ],
            },
          },
        },
        required: ["hooks"],
      };

      const prompt = `Generate 3 ultra-high-CTR first-sentence VIRAL HOOK variations for a Facebook animal rescue post (Audience: 81.9% Women 55-75+ in US/CA/UK/AU).
Each hook must be 1–2 crisp sentences (60–125 chars, strictly under the 138-char mobile "See more" fold) based on the story's peak emotional/visual moment:
- Hook 1 (ID: "H1", formulaName: "Gold Standard Visual Paradox ★"): Focuses on the shelter setting + tactile physical object + spelled-out time contrast with period before emojis (e.g., "She came back to the shelter in the exact same cardboard box she left in five years ago. 📦💔"). Use warm gendered pronouns ("She"/"He", NEVER "it"!).
- Hook 2 (ID: "H2", formulaName: "Visceral Discovery & Reaction"): Focuses on the exact physical discovery scene and human/animal reaction without spoiling the ending (e.g., "Staff at C.A.R.E. Sanctuary spotted a crate in the driveway one morning. Their stomachs dropped as they got closer. 📦").
- Hook 3 (ID: "H3", formulaName: "Vulnerable Physical Behavior"): Focuses on the animal's immediate vulnerable action in the moment of crisis (e.g., "Returned to the shelter after five years with a family, Shelly hid behind her litter box and barely let anyone touch her. 📦💔").

RULES:
- Zero fake clickbait, zero fabricated facts, zero cold "it" pronouns for animals, zero ending spoilers.
- ctrRationale must be in Vietnamese explaining why this hook maximizes "See more" CTR.

SOURCE STORY:
${sourceText.slice(0, 2500)}

CURRENT CAPTION:
${currentCaption.slice(0, 1200)}

EMOTIONAL ANCHOR:
${emotionalAnchor}`;

      const out = await callGeminiJsonWithFallback<{ hooks: ViralHookSuggestion[] }>({
        prompt,
        systemInstruction: PV_WRITER_SYSTEM_ROLE,
        responseSchema: hookSchema,
        temperature: 0.55,
        requestedDepth: "LOW",
        preferredModel: validModel,
      });

      const cleanedHooks: ViralHookSuggestion[] = (out.data.hooks || []).slice(0, 3).map((h, i) => {
        const text = normalizeQuoteTypography(String(h.hookText || "").trim());
        return {
          id: h.id || `H${i + 1}`,
          formulaName: h.formulaName || `Viral Hook ${i + 1}`,
          hookText: text,
          peakMomentUsed: h.peakMomentUsed || "",
          predictedCtrScore: Number(h.predictedCtrScore) || 9.5,
          ctrRationale: h.ctrRationale || "Tối ưu điểm cắt trước nút See more.",
          charCount: text.length,
        };
      });

      res.json({ hooks: cleanedHooks, modelUsed: out.modelUsed });
    } catch (error: any) {
      const classified = classifyGeminiError(error);
      res.status(500).json({
        error: classified.rawMessage,
        errorCode: classified.errorCode,
      });
    }
  });

  app.post("/api/caption/rewrite-originality", async (req, res) => {
    try {
      const {
        captionText = "",
        sourceText = "",
        overlapPhrases = [],
        model = "auto",
      } = req.body as {
        captionText?: string;
        sourceText?: string;
        overlapPhrases?: string[];
        model?: CaptionModelId;
      };

      if (!captionText.trim() || !sourceText.trim()) {
        res.status(400).json({ error: "Missing captionText or sourceText." });
        return;
      }

      const validModel: CaptionModelId = VALID_CAPTION_MODELS.has(model) ? model : "auto";

      const rewriteSchema = {
        type: Type.OBJECT,
        properties: {
          paragraphs: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          replacedNotes: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ["paragraphs", "replacedNotes"],
      };

      const inputParagraphs = captionText
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean);

      let currentCaption = captionText.trim();
      let currentOverlaps =
        overlapPhrases.length > 0
          ? overlapPhrases
          : detectSourceOverlapPhrases(currentCaption, sourceText, [], 5);
      let allNotes: string[] = [];
      let modelUsed = "";

      for (let pass = 1; pass <= 2; pass++) {
        if (pass > 1 && currentOverlaps.length === 0) break;

        const workingParagraphs = currentCaption
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean);

        const prompt = `Rewrite ONLY the overlapping prose phrases in the CURRENT CAPTION PARAGRAPHS below using natural Tell-a-Friend / Chunking English so that ZERO non-quote prose phrases copy >= 5 consecutive words from the ORIGINAL SOURCE (to avoid Facebook Unoriginal Content flags).

OVERLAPPING PHRASES TO REWORD (PASS ${pass} — MUST NOT APPEAR WITH >=5 CONSECUTIVE MATCHING WORDS):
${currentOverlaps.map((p, i) => `${i + 1}. "${p}"`).join("\n")}

STRICT PRESERVATION RULES:
1. Return the exact same number of elements in "paragraphs" (${workingParagraphs.length > 0 ? workingParagraphs.length : inputParagraphs.length} items), matching each paragraph 1-to-1 so double-newline spacing between every paragraph is 100% preserved!
2. Keep all facts, people names, pet names, numbers, and chronological order 100% accurate.
3. Keep any quoted speech inside “...” 100% VERBATIM — do NOT alter words inside quotation marks!
4. Keep the warm emotional rhythm, emojis, CTA question, and final "Story via ..." paragraph intact.
5. Zero AI clichés ("heartwarming", "forever home", "remarkable", "journey", "inseparable", etc.) and zero external URLs.
6. In "replacedNotes", briefly list in Vietnamese what phrases you rewrote cleanly.

ORIGINAL SOURCE (DO NOT COPY >=5 CONSECUTIVE WORDS FROM HERE):
${sourceText.slice(0, 3000)}

CURRENT CAPTION PARAGRAPHS:
${(workingParagraphs.length > 0 ? workingParagraphs : inputParagraphs)
  .map((p, idx) => `[P${idx + 1}] ${p}`)
  .join("\n\n")}`;

        const out = await callGeminiJsonWithFallback<{
          paragraphs: string[];
          replacedNotes: string[];
        }>({
          prompt,
          systemInstruction: PV_WRITER_SYSTEM_ROLE,
          responseSchema: rewriteSchema,
          temperature: pass === 1 ? 0.45 : 0.65,
          requestedDepth: "LOW",
          preferredModel: validModel,
        });

        modelUsed = out.modelUsed;
        const cleanParagraphs = (Array.isArray(out.data.paragraphs) ? out.data.paragraphs : [])
          .map((p) => normalizeQuoteTypography(String(p || "").replace(/^\[P\d+\]\s*/i, "").trim()))
          .filter(Boolean);

        if (cleanParagraphs.length > 0) {
          currentCaption = cleanParagraphs.join("\n\n");
        }
        if (Array.isArray(out.data.replacedNotes)) {
          allNotes = [...allNotes, ...out.data.replacedNotes];
        }
        currentOverlaps = detectSourceOverlapPhrases(currentCaption, sourceText, [], 5);
        if (currentOverlaps.length === 0) break;
      }

      res.json({
        rewrittenCaption: currentCaption,
        replacedNotes: [...new Set(allNotes)],
        overlapPhrases: currentOverlaps,
        modelUsed,
      });
    } catch (error: any) {
      const classified = classifyGeminiError(error);
      res.status(500).json({
        error: classified.rawMessage,
        errorCode: classified.errorCode,
      });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Pawsitive StoryLab server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
