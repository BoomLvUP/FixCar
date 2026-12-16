import { NextResponse } from "next/server";

const ALLOWED_HOSTS = new Set([
  "google.com",
  "www.google.com",
  "maps.google.com",
  "google.co.th",
  "www.google.co.th",
  "maps.google.co.th",
  "maps.app.goo.gl",
  "goo.gl",
]);

function isAllowedGoogleMapsUrl(rawUrl: string): boolean {
  try {
    const u = new URL(rawUrl);
    if (u.protocol !== "https:" && u.protocol !== "http:") return false;
    return ALLOWED_HOSTS.has(u.hostname.toLowerCase());
  } catch {
    return false;
  }
}

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)));
}

function detectCategory(
  text: string
): "เครื่องยนต์" | "แบตเตอรี่" | "ยาง" | "EV" | "จักรยานยนต์" {
  const lower = text.toLowerCase();
  if (lower.includes("ev") || lower.includes("รถยนต์ไฟฟ้า") || lower.includes("สถานีชาร์จ")) {
    return "EV";
  }
  if (
    lower.includes("จักรยานยนต์") ||
    lower.includes("มอเตอร์ไซค์") ||
    lower.includes("มอไซค์") ||
    lower.includes("มอไซ") ||
    lower.includes("สกูตเตอร์") ||
    lower.includes("บิ๊กไบค์")
  ) {
    return "จักรยานยนต์";
  }
  if (
    lower.includes("ยาง") ||
    lower.includes("ปะยาง") ||
    lower.includes("ล้อแม็ก") ||
    lower.includes("ตั้งศูนย์")
  ) {
    return "ยาง";
  }
  if (
    lower.includes("แบตเตอรี่") ||
    lower.includes("แบตเตอรี") ||
    lower.includes("ไดนาโม") ||
    lower.includes("ซ่อมแอร์") ||
    lower.includes("แอร์รถยนต์")
  ) {
    return "แบตเตอรี่";
  }
  return "เครื่องยนต์";
}

function extractMetaContent(html: string, prop: string): string {
  const r1 = new RegExp(
    `<meta[^>]+(?:property|name|itemprop)=["']${prop}["'][^>]+content=["']([^"']+)["']`,
    "i"
  );
  const m1 = html.match(r1);
  if (m1?.[1]) return decodeHtmlEntities(m1[1].trim());

  const r2 = new RegExp(
    `<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name|itemprop)=["']${prop}["']`,
    "i"
  );
  const m2 = html.match(r2);
  if (m2?.[1]) return decodeHtmlEntities(m2[1].trim());

  return "";
}

function extractCoordsFromText(str: string): { lat: number; lng: number } | null {
  // 1. Exact place pin !3d<lat>!4d<lng> (use last occurrence in place URL)
  const pinMatches = [...str.matchAll(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/g)];
  if (pinMatches.length > 0) {
    const last = pinMatches[pinMatches.length - 1];
    const lat = parseFloat(last[1]);
    const lng = parseFloat(last[2]);
    if (Math.abs(lat) <= 90 && Math.abs(lng) <= 180) return { lat, lng };
  }

  // 2. Query parameters ?q=lat,lng / ?ll=lat,lng / center=lat,lng
  const qMatch = str.match(
    /[?&](?:q|query|ll|center|destination|viewpoint)=(-?\d+\.\d+)(?:,|%2C|\s+)(-?\d+\.\d+)/i
  );
  if (qMatch) {
    const lat = parseFloat(qMatch[1]);
    const lng = parseFloat(qMatch[2]);
    if (Math.abs(lat) <= 90 && Math.abs(lng) <= 180) return { lat, lng };
  }

  // 3. Viewport @lat,lng
  const atMatch = str.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (atMatch) {
    const lat = parseFloat(atMatch[1]);
    const lng = parseFloat(atMatch[2]);
    if (Math.abs(lat) <= 90 && Math.abs(lng) <= 180) return { lat, lng };
  }

  return null;
}

function extractNameFromPlaceUrl(urlStr: string): string {
  const m = urlStr.match(/\/maps\/place\/([^/?#]+)/);
  if (!m?.[1]) return "";
  try {
    const decoded = decodeURIComponent(m[1].replace(/\+/g, " ")).trim();
    // Ignore raw DMS or decimal coordinate strings used as place slug
    if (/^\d+[°.\s]/.test(decoded) && /[NSWE]/i.test(decoded)) return "";
    if (/^-?\d+\.\d+\s*,\s*-?\d+\.\d+$/.test(decoded)) return "";
    return decoded;
  } catch {
    return "";
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const rawInput = String(body?.url || "").trim();

    if (!rawInput) {
      return NextResponse.json(
        { error: "กรุณาวางลิงก์ Google Maps ของร้านซ่อม" },
        { status: 400 }
      );
    }

    // Extract URL even if user pasted "ชื่อร้าน https://maps.app.goo.gl/..." from mobile share sheet
    const urlMatch = rawInput.match(/https?:\/\/[^\s"'<>]+/i);
    if (!urlMatch) {
      return NextResponse.json(
        { error: "ไม่พบรูปแบบลิงก์ URL ที่ถูกต้อง กรุณาวางลิงก์จาก Google Maps" },
        { status: 400 }
      );
    }

    const inputUrl = urlMatch[0];
    const prefixHint = rawInput.slice(0, urlMatch.index).replace(/[-–—:|]/g, " ").trim();

    if (!isAllowedGoogleMapsUrl(inputUrl)) {
      return NextResponse.json(
        { error: "รองรับเฉพาะลิงก์จาก Google Maps (google.com/maps หรือ maps.app.goo.gl) เท่านั้น" },
        { status: 400 }
      );
    }

    let resolvedUrl = inputUrl;
    let html = "";

    try {
      const res = await fetch(inputUrl, {
        method: "GET",
        redirect: "follow",
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
          "Accept-Language": "th-TH,th;q=0.9,en;q=0.8",
        },
      });
      if (res.url && isAllowedGoogleMapsUrl(res.url)) {
        resolvedUrl = res.url;
      }
      html = await res.text();
    } catch {
      // Even if network fetch fails, we can still parse full URLs directly
    }

    // Check if HTML contains a redirect URL to /maps/place/... (common on some goo.gl pages)
    if (!resolvedUrl.includes("/maps/place/") && html) {
      const embeddedPlaceUrl = html.match(
        /https:\/\/www\.google\.[a-z.]+\/maps\/place\/[^"'\\\s<>]+/i
      );
      if (embeddedPlaceUrl?.[0]) {
        resolvedUrl = decodeHtmlEntities(embeddedPlaceUrl[0]);
      }
    }

    // 1. Extract Coordinates
    let coords = extractCoordsFromText(resolvedUrl) || extractCoordsFromText(inputUrl);
    if (!coords && html) {
      coords = extractCoordsFromText(html);
    }

    if (!coords) {
      return NextResponse.json(
        {
          error:
            "ไม่พบพิกัดในลิงก์นี้ กรุณาเปิดหมุดร้านใน Google Maps แล้วคัดลอกลิงก์จากแถบที่อยู่หรือปุ่มแชร์อีกครั้ง",
        },
        { status: 422 }
      );
    }

    // 2. Extract Metadata from OpenGraph / Title / URL
    const ogTitle = html ? extractMetaContent(html, "og:title") || extractMetaContent(html, "name") : "";
    const ogDesc = html
      ? extractMetaContent(html, "og:description") || extractMetaContent(html, "description")
      : "";
    const ogImage = html ? extractMetaContent(html, "og:image") || extractMetaContent(html, "image") : "";

    let name = extractNameFromPlaceUrl(resolvedUrl);
    let address = "";
    let gmapsType = "";
    let ratingAvg = 5.0;

    // og:title on Google Maps is typically "ชื่อร้าน · ที่อยู่..."
    if (ogTitle && !ogTitle.toLowerCase().startsWith("google maps")) {
      const cleanTitle = ogTitle.replace(/\s*-\s*Google Maps$/i, "").trim();
      const parts = cleanTitle.split(/\s*·\s*/);
      if (!name && parts[0]) {
        name = parts[0].trim();
      }
      if (parts.length > 1) {
        address = parts.slice(1).join(" ").trim();
      }
    }

    if (!name && prefixHint) {
      name = prefixHint;
    }

    // og:description is typically "★★★★★ · ร้านซ่อมจักรยานยนต์ · ที่อยู่"
    const isGenericDesc =
      ogDesc.includes("ค้นหาธุรกิจในท้องถิ่น") ||
      ogDesc.toLowerCase().includes("find local businesses");

    if (ogDesc && !isGenericDesc) {
      const descParts = ogDesc.split(/\s*·\s*/);
      for (const part of descParts) {
        if (part.includes("★")) {
          const starCount = (part.match(/★/g) || []).length;
          const numMatch = part.match(/([1-5]\.\d)/);
          if (numMatch) ratingAvg = parseFloat(numMatch[1]);
          else if (starCount >= 1 && starCount <= 5) ratingAvg = starCount;
        } else if (!gmapsType && part.length < 60) {
          gmapsType = part.trim();
        } else if (!address && part.length >= 10) {
          address = part.trim();
        }
      }
    }

    // Fallback: Reverse geocode readable Thai road/subdistrict/district via OpenStreetMap Nominatim
    if (!address) {
      try {
        const nomRes = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${coords.lat}&lon=${coords.lng}&accept-language=th`,
          {
            headers: { "User-Agent": "FixCarNearMe-Ubon/1.0" },
          }
        );
        if (nomRes.ok) {
          const nom = await nomRes.json();
          const a = nom?.address || {};
          const addrParts = [
            a.house_number,
            a.road,
            a.village || a.suburb || a.town || a.municipality
              ? `ต.${(a.village || a.suburb || a.town || a.municipality).replace(/^ตำบล\s*/, "")}`
              : "",
            a.county || a.city || a.city_district || "",
            a.province || a.state || "",
            a.postcode || "",
          ].filter(Boolean);
          if (addrParts.length > 0) {
            address = addrParts.join(" ");
          } else if (nom?.display_name) {
            address = String(nom.display_name).replace(/,\s*ประเทศไทย$/, "");
          }
        }
      } catch {
        // Ignore reverse geocode failure
      }
    }

    // Upgrade real shop photo URL if og:image is a user/place photo (not a generic map icon)
    let imageUrl = "";
    if (
      ogImage &&
      ogImage.includes("googleusercontent.com") &&
      !ogImage.includes("google_maps") &&
      !ogImage.includes("branding")
    ) {
      const eqIdx = ogImage.lastIndexOf("=");
      imageUrl =
        (eqIdx > ogImage.indexOf("googleusercontent.com") + 20
          ? ogImage.slice(0, eqIdx)
          : ogImage) + "=w900-h600-k-no";
    }

    // Try extracting Thai phone number if present in page metadata
    let phone = "";
    if (html) {
      const telMatch = html.match(/(?:tel:|"tel:)(\+?66|0)([\d\s-]{8,12})/i);
      if (telMatch) {
        const digits = ("0" + telMatch[2].replace(/\D/g, "")).slice(-10);
        if (digits.length === 10 && digits.startsWith("0")) {
          phone = `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
        } else if (digits.length === 9 && digits.startsWith("0")) {
          phone = `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
        }
      }
    }

    // Try extracting Facebook URL if linked on the place metadata
    let facebookUrl = "";
    if (html) {
      const fbMatch = html.match(/https?:\/\/(?:www\.|m\.)?facebook\.com\/[^"'\\\s<>]+/i);
      if (fbMatch?.[0] && !fbMatch[0].includes("sharer")) {
        facebookUrl = decodeHtmlEntities(fbMatch[0].replace(/\\u0026/g, "&").split("&mibextid=")[0]);
      }
    }

    const category = detectCategory(`${name} ${gmapsType} ${ogDesc}`);

    return NextResponse.json({
      success: true,
      shop: {
        name,
        category,
        gmaps_type: gmapsType,
        address,
        phone,
        facebook_url: facebookUrl,
        rating_avg: ratingAvg,
        latitude: Number(coords.lat.toFixed(7)),
        longitude: Number(coords.lng.toFixed(7)),
        image_url: imageUrl,
        google_maps_url: resolvedUrl,
      },
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "เกิดข้อผิดพลาดในการดึงข้อมูลลิงก์";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
