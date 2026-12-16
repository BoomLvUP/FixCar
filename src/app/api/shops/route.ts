import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const SUPABASE_SECRET_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

const supabaseAdmin =
  SUPABASE_URL && SUPABASE_SECRET_KEY
    ? createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, {
        auth: { persistSession: false },
      })
    : null;

// GET: Retrieve all shops from Supabase
export async function GET() {
  try {
    if (!supabaseAdmin) {
      return NextResponse.json({ shops: [], notice: "Supabase env not configured" });
    }

    const { data, error } = await supabaseAdmin
      .from("shops")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ shops: data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// POST: Create a new repair shop into Supabase
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, category, phone, address, latitude, longitude, rating_avg, open_status } = body;

    if (!name || !latitude || !longitude) {
      return NextResponse.json({ error: "กรุณาระบุชื่อร้านและพิกัดแผนที่ให้ครบถ้วน" }, { status: 400 });
    }

    if (!supabaseAdmin) {
      return NextResponse.json(
        { error: "Supabase environment variables are not configured" },
        { status: 503 }
      );
    }

    const { data, error } = await supabaseAdmin
      .from("shops")
      .insert([
        {
          name: name.trim(),
          category: category || "เครื่องยนต์",
          phone: phone?.trim() || "",
          address: address?.trim() || "ต.ธาตุ อ.วารินชำราบ จ.อุบลราชธานี",
          rating_avg: rating_avg || 5.0,
          open_status: open_status || "เปิดอยู่",
          latitude: Number(latitude),
          longitude: Number(longitude),
        },
      ])
      .select();

    if (error) {
      console.error("Supabase insert error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, shop: data?.[0] });
  } catch (err: any) {
    console.error("API error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
