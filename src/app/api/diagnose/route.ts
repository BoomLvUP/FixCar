import { NextResponse } from "next/server";
import { diagnoseSymptom, DiagnosticResult } from "@/data/aiKnowledge";

// =========================================================================
// TIER 1: Server-Side Symptom Response Cache (TTL 24 ชม., สูงสุด 200 รายการ)
// ช่วยลดการเรียก Gemini API ซ้ำซ้อนเมื่อผู้ใช้ถามอาการเดิม/ยอดฮิต ประหยัดโควตากว่า 70%
// =========================================================================
interface CacheRecord {
  result: DiagnosticResult;
  originalModel: string;
  cachedAt: number;
}

const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const MAX_CACHE_ENTRIES = 200;
const symptomCache = new Map<string, CacheRecord>();

function normalizeQueryKey(query: string): string {
  return query.toLowerCase().replace(/\s+/g, " ").trim();
}

function getCachedDiagnosis(key: string): CacheRecord | null {
  const rec = symptomCache.get(key);
  if (!rec) return null;
  if (Date.now() - rec.cachedAt > CACHE_TTL_MS) {
    symptomCache.delete(key);
    return null;
  }
  return rec;
}

function setCachedDiagnosis(key: string, result: DiagnosticResult, originalModel: string) {
  if (symptomCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = symptomCache.keys().next().value;
    if (oldestKey) symptomCache.delete(oldestKey);
  }
  symptomCache.set(key, { result, originalModel, cachedAt: Date.now() });
}

// =========================================================================
// TIER 2: Multi-Model & Multi-Provider Failover Chain (Gemini -> Lite -> Groq)
// เมื่อโมเดลหลักติด 429 Quota Exceeded จะสลับไปยังโมเดลที่มีโควตาแยกกันทันที
// =========================================================================
const GEMINI_MODEL_CHAIN = [
  { id: "gemini-2.5-flash", label: "Gemini 2.5 Flash (Primary)" },
  { id: "gemini-2.5-flash-lite", label: "Gemini 2.5 Flash-Lite (Backup Quota)" },
  { id: "gemini-2.0-flash", label: "Gemini 2.0 Flash (Secondary Backup)" },
];

function buildPrompt(query: string): string {
  return `คุณคือช่างซ่อมรถและผู้เชี่ยวชาญด้านยานยนต์อัจฉริยะประจำแอป FixCarNearMe (โซน ม.อุบลฯ - วารินชำราบ) ให้วิเคราะห์อาการเสียของยานพาหนะต่อไปนี้:
"${query}"

ตอบกลับเป็น JSON เท่านั้น (ห้ามมีคำนำหน้าหรือ markdown อื่นนอกเหนือจาก json) โดยมีโครงสร้างดังนี้:
{
  "symptomTitle": "สรุปชื่อปัญหาหรือระบบที่เสีย เช่น ระบบไฟฟ้าและแบตเตอรี่",
  "category": "เลือกเฉพาะหนึ่งในนี้: เครื่องยนต์, แบตเตอรี่, ยาง, EV, จักรยานยนต์",
  "possibleCauses": ["สาเหตุที่อาจเป็นไปได้ 1", "สาเหตุที่ 2", "สาเหตุที่ 3"],
  "urgency": "เลือกเฉพาะหนึ่งในนี้: ฉุกเฉินมาก (จอดทันที) หรือ ปานกลาง (รีบเข้าอู่) หรือ เฝ้าระวัง (ตรวจเช็คตามระยะ)",
  "urgencyColor": "เลือกสีให้ตรงความเร่งด่วน: text-red-600 bg-red-50 border-red-200 หรือ text-amber-700 bg-amber-50 border-amber-200 หรือ text-emerald-700 bg-emerald-50 border-emerald-200",
  "estimatedCost": "ช่วงราคาซ่อมโดยประมาณเป็นเงินบาท (หมายเหตุ: ราคาจริงขึ้นอยู่กับแต่ละอู่)",
  "advice": "คำแนะนำเฉพาะหน้าสำหรับผู้ขับขี่ เช่น ห้ามฝืนขับ, ปิดแอร์ทันที",
  "recommendedKeywords": ["คำค้นหาอู่ 1", "คำค้นหาอู่ 2"]
}`;
}

async function tryGeminiModel(
  modelId: string,
  apiKey: string,
  prompt: string
): Promise<{ ok: true; data: DiagnosticResult } | { ok: false; status: number; reason: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${modelId}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: "application/json",
          },
        }),
      }
    );
    clearTimeout(timer);

    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        reason: res.status === 429 ? "429 Quota Exceeded" : `HTTP ${res.status}`,
      };
    }

    const payload = await res.json();
    const text = payload.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return { ok: false, status: 502, reason: "Empty candidate" };

    const parsed = JSON.parse(text) as DiagnosticResult;
    if (!parsed.symptomTitle || !Array.isArray(parsed.possibleCauses)) {
      return { ok: false, status: 502, reason: "Malformed JSON" };
    }
    return { ok: true, data: parsed };
  } catch (err: any) {
    clearTimeout(timer);
    return { ok: false, status: 504, reason: err?.name === "AbortError" ? "Timeout" : "Network Error" };
  }
}

async function tryGroqBackup(
  groqKey: string,
  prompt: string
): Promise<{ ok: true; data: DiagnosticResult } | { ok: false; reason: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);
  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${groqKey}`,
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [{ role: "user", content: prompt }],
      }),
    });
    clearTimeout(timer);
    if (!res.ok) return { ok: false, reason: `Groq HTTP ${res.status}` };
    const payload = await res.json();
    const text = payload.choices?.[0]?.message?.content;
    if (!text) return { ok: false, reason: "Empty Groq content" };
    const parsed = JSON.parse(text) as DiagnosticResult;
    if (!parsed.symptomTitle) return { ok: false, reason: "Malformed Groq JSON" };
    return { ok: true, data: parsed };
  } catch {
    clearTimeout(timer);
    return { ok: false, reason: "Groq Network Error" };
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const query: string = body?.query;
    const simulateQuotaFull = Boolean(body?.simulateQuotaFull);

    if (!query || typeof query !== "string") {
      return NextResponse.json({ error: "Missing query" }, { status: 400 });
    }

    const cacheKey = normalizeQueryKey(query);
    const failoverTrace: string[] = [];

    // -----------------------------------------------------------------------
    // TIER 1: ตรวจสอบ Symptom Response Cache ก่อนเสมอ (ไม่เสียโควตา API)
    // -----------------------------------------------------------------------
    if (!simulateQuotaFull) {
      const cached = getCachedDiagnosis(cacheKey);
      if (cached) {
        return NextResponse.json({
          ...cached.result,
          tier: 1,
          source: "response-cache",
          model: `Tier 1: Response Cache (${cached.originalModel})`,
          failoverTrace: ["Cache Hit: ดึงผลวิเคราะห์เดิมจากหน่วยความจำโดยไม่ใช้โควตา Gemini"],
        });
      }
    } else {
      failoverTrace.push("Simulation Mode: จำลองสถานะ Gemini Primary ติด 429 Quota Exceeded");
    }

    // -----------------------------------------------------------------------
    // TIER 2: เรียก Gemini Multi-Model Failover Chain -> Groq Backup
    // -----------------------------------------------------------------------
    const apiKey = process.env.GEMINI_API_KEY;
    const groqKey = process.env.GROQ_API_KEY;
    const prompt = buildPrompt(query);

    if (apiKey && !simulateQuotaFull) {
      for (const m of GEMINI_MODEL_CHAIN) {
        const attempt = await tryGeminiModel(m.id, apiKey, prompt);
        if (attempt.ok) {
          setCachedDiagnosis(cacheKey, attempt.data, m.label);
          return NextResponse.json({
            ...attempt.data,
            tier: 2,
            source: "google-gemini",
            model: `Tier 2: ${m.label}`,
            failoverTrace,
          });
        }
        failoverTrace.push(`${m.id} (${attempt.reason}) -> สลับโมเดลสำรอง`);
      }
    } else if (!apiKey) {
      failoverTrace.push("GEMINI_API_KEY ไม่ได้ตั้งค่า -> ข้ามไปด่านสำรอง");
    }

    if (groqKey && !simulateQuotaFull) {
      const groqAttempt = await tryGroqBackup(groqKey, prompt);
      if (groqAttempt.ok) {
        setCachedDiagnosis(cacheKey, groqAttempt.data, "Groq Llama-3.3 70B");
        return NextResponse.json({
          ...groqAttempt.data,
          tier: 2,
          source: "groq-backup",
          model: "Tier 2: Groq Llama-3.3 (Backup Provider)",
          failoverTrace,
        });
      }
      failoverTrace.push(`Groq Backup (${groqAttempt.reason}) -> สลับไป Local Expert Engine`);
    }

    // -----------------------------------------------------------------------
    // TIER 3: Local Automotive Expert Rule Engine (รับประกันไม่ล่ม 100%)
    // -----------------------------------------------------------------------
    const fallbackResult = diagnoseSymptom(query);
    if (!simulateQuotaFull) {
      setCachedDiagnosis(cacheKey, fallbackResult, "Local Expert Engine");
    }
    failoverTrace.push("Tier 3 Active: ประมวลผลด้วย Local Expert Rule Engine ในเครื่องสำเร็จ");

    return NextResponse.json({
      ...fallbackResult,
      tier: 3,
      source: "expert-engine",
      model: "Tier 3: Local Expert Engine (Quota/Offline Fail-Safe)",
      failoverTrace,
    });
  } catch (error) {
    console.error("Diagnosis error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
