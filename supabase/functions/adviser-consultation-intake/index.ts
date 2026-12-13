import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsBase = {
  "Access-Control-Allow-Headers": "content-type, apikey, authorization",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin"
};

function response(body: Record<string, unknown>, status = 200, origin: string | null = null) {
  const headers = new Headers({ "Content-Type": "application/json", "Cache-Control": "no-store", ...corsBase });
  if (origin) headers.set("Access-Control-Allow-Origin", origin);
  return new Response(JSON.stringify(body), { status, headers });
}

function clean(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  const allowedOrigin = !origin ||
    origin === "https://adv-imran-arefin.vercel.app" ||
    origin === "https://the-adviser.vercel.app" ||
    origin === "https://the-advisor-nyi.pages.dev" ||
    origin === "https://the-advisor-direction-b-test.the-advisor-nyi.pages.dev" ||
    origin === "https://4ed54fb5.the-advisor-nyi.pages.dev" ||
    /^https:\/\/the-adviser-[a-z0-9-]+\.vercel\.app$/.test(origin);

  if (!allowedOrigin) return response({ error: "Origin not allowed." }, 403);
  if (req.method === "OPTIONS") return new Response("ok", { headers: { ...corsBase, ...(origin ? { "Access-Control-Allow-Origin": origin } : {}) } });
  if (req.method !== "POST") return response({ error: "Method not allowed." }, 405, origin);

  try {
    const body = await req.json();
    if (clean(body.website, 200)) {
      return response({ success: true, reference: "ADV-" + crypto.randomUUID().replaceAll("-", "").slice(0, 10).toUpperCase() }, 200, origin);
    }

    const name = clean(body.name, 120);
    const email = clean(body.email, 180).toLowerCase();
    const phone = clean(body.phone, 40);
    const country = clean(body.country, 80);
    const service = clean(body.service, 120);
    const brief = clean(body.brief, 3000);
    const preferredTime = clean(body.preferred_time, 100);
    const consent = body.consent === true;

    if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || service.length < 2 || brief.length < 10 || !consent) {
      return response({ error: "Please complete the required fields and consent checkbox." }, 400, origin);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceRoleKey) return response({ error: "Secure intake storage is not configured." }, 503, origin);

    const bearer = req.headers.get("authorization") || "";
    const bearerToken = bearer.startsWith("Bearer ") ? bearer.slice(7) : "";
    const publishableKey = Deno.env.get("SUPABASE_PUBLISHABLE_KEY") || "";
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY") || "";
    const requestApiKey = req.headers.get("apikey") || "";
    const isPublicApiKey = bearerToken !== "" &&
      (bearerToken === requestApiKey || bearerToken === publishableKey || bearerToken === anonKey);
    let userId: string | null = null;

    // supabase-js sends the publishable/anon API key as Authorization for
    // signed-out visitors. Do not mistake that public API key for a user JWT.
    // Only verify Authorization as a user session when it is not one of the
    // configured public API keys.
    if (bearerToken && !isPublicApiKey) {
      const authApiKey = publishableKey || anonKey;
      if (!authApiKey) return response({ error: "Account verification is temporarily unavailable." }, 503, origin);
      const authClient = createClient(supabaseUrl, authApiKey, {
        global: { headers: { Authorization: bearer } },
        auth: { persistSession: false, autoRefreshToken: false }
      });
      const { data: authData, error: authError } = await authClient.auth.getUser(bearerToken);
      if (authError || !authData.user) return response({ error: "Your sign-in session could not be verified. Please sign in again." }, 401, origin);
      userId = authData.user.id;
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: org, error: orgError } = await supabase.from("organizations").select("id").eq("slug", "imran-ai").single();
    if (orgError || !org) return response({ error: "Consultation workspace is unavailable." }, 503, origin);

    const forwarded = req.headers.get("x-forwarded-for") || req.headers.get("cf-connecting-ip") || "unknown";
    const ip = forwarded.split(",")[0].trim().slice(0, 100);
    const userAgent = clean(req.headers.get("user-agent"), 300);
    const pepper = serviceRoleKey.slice(0, 32);
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip + ":" + pepper));
    const ipHash = Array.from(new Uint8Array(digest)).map(x => x.toString(16).padStart(2, "0")).join("");

    const cutoff = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const { count, error: rateError } = await supabase.from("adviser_consultation_requests")
      .select("id", { count: "exact", head: true })
      .eq("ip_hash", ipHash)
      .gte("created_at", cutoff);
    if (rateError) return response({ error: "Unable to verify the submission limit. Please try later." }, 503, origin);
    if ((count || 0) >= 3) return response({ error: "Submission limit reached. Please try again later or email the practice directly." }, 429, origin);

    const { data: record, error: insertError } = await supabase.from("adviser_consultation_requests").insert({
      organization_id: org.id,
      user_id: userId,
      name,
      email,
      phone: phone || null,
      country: country || null,
      service,
      brief,
      preferred_time: preferredTime || null,
      consent: true,
      source: "the-adviser-website",
      ip_hash: ipHash,
      user_agent: userAgent || null
    }).select("reference").single();

    if (insertError || !record) return response({ error: "The enquiry could not be saved. Please email the practice directly." }, 503, origin);

    const { data: existingContact } = await supabase.from("contacts").select("id").eq("organization_id", org.id).ilike("email", email).limit(1).maybeSingle();
    if (!existingContact) {
      const { data: owner } = await supabase.from("organization_members").select("user_id").eq("organization_id", org.id).eq("role", "owner").eq("is_active", true).limit(1).maybeSingle();
      if (owner?.user_id) {
        await supabase.from("contacts").insert({
          organization_id: org.id, full_name: name, email, phone: phone || null,
          organization_name: null, contact_type: "prospect",
          notes: "Website enquiry " + record.reference + ". Service: " + service,
          created_by: owner.user_id
        });
      }
    }
    return response({ success: true, reference: record.reference }, 201, origin);
  } catch {
    return response({ error: "The enquiry service is temporarily unavailable." }, 503, origin);
  }
});
