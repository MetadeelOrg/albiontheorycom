import { isIP } from "node:net";
import { NextResponse, userAgent } from "next/server";

const maxCvSize = 3 * 1024 * 1024;
const maxBodySize = maxCvSize + 64 * 1024;
const contactLimits = {
  name: 200, email: 254, phone: 80,
  messengerId: 200, service: 100, message: 10000,
};
const careerLimits = { name: 200, phone: 80, linkedin: 500, role: 100 };
const roles = ["lead-blockchain-engineer", "cpp-developer", "python-developer", "java-developer"];

function metadata(request) {
  const { headers } = request;
  const trustedProxy = process.env.VERCEL === "1" || process.env.TRUST_SUBMISSION_PROXY === "1";
  const ip = trustedProxy ? headers.get("x-real-ip")?.trim() : null;
  const country = trustedProxy ? headers.get("x-vercel-ip-country") : null;
  let city = trustedProxy ? headers.get("x-vercel-ip-city") : null;
  if (city) {
    try {
      city = decodeURIComponent(city);
    } catch {
      city = null;
    }
  }

  return {
    os_type: userAgent(request).os.name || null,
    ip: ip && isIP(ip) ? ip : null,
    country: /^[A-Z]{2}$/.test(country ?? "") ? country : null,
    city: city?.slice(0, 200) || null,
  };
}

async function parseForm(request) {
  const reader = request.body.getReader();
  const chunks = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBodySize) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  return new Response(new Blob(chunks), {
    headers: { "content-type": request.headers.get("content-type") },
  }).formData();
}

function error(message, status) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(request) {
  if (!request.headers.get("content-type")?.startsWith("multipart/form-data;") || !request.body) {
    return error("Invalid form submission.", 400);
  }

  let form;
  try {
    form = await parseForm(request);
  } catch {
    return error("Invalid form submission.", 400);
  }
  if (!form) return error("The CV must be 3 MB or smaller.", 413);

  const kind = form.get("kind");
  const isCareer = kind === "career";
  const id = form.get("submission_id");
  if ((!isCareer && kind !== "contact") || typeof id !== "string" ||
      !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id)) {
    return error("Invalid form submission.", 400);
  }

  const fields = {};
  for (const [field, limit] of Object.entries(isCareer ? careerLimits : contactLimits)) {
    const raw = form.get(field);
    const value = typeof raw === "string" ? raw.trim() : "";
    if (!value || value.length > limit) return error("Check the required fields and try again.", 400);
    fields[field] = value;
  }

  const projectUrl = process.env.SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!projectUrl || !secret) return error("Submissions are temporarily unavailable.", 503);

  let record;
  if (isCareer) {
    const profile = URL.canParse(fields.linkedin) ? new URL(fields.linkedin) : null;
    if (profile?.protocol !== "https:" || !/^(?:[a-z0-9-]+\.)?linkedin\.com$/.test(profile.hostname)) {
      return error("Enter a valid LinkedIn profile URL.", 400);
    }
    if (!roles.includes(fields.role)) return error("Choose a listed role.", 400);

    const cv = form.get("cv");
    if (!(cv instanceof File) || !cv.size || !/\.(pdf|docx?)$/i.test(cv.name)) {
      return error("Choose a CV in PDF, DOC, or DOCX format.", 400);
    }
    if (cv.size > maxCvSize) return error("The CV must be 3 MB or smaller.", 413);

    record = {
      ...fields,
      cv_filename: cv.name.slice(0, 255),
      cv_data: "\\x" + Buffer.from(await cv.arrayBuffer()).toString("hex"),
    };
  } else {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) {
      return error("Enter a valid email address.", 400);
    }
    const { messengerId, ...contact } = fields;
    record = { ...contact, messenger_id: messengerId };
  }

  const table = isCareer ? "job_applications" : "contact_submissions";
  const headers = {
    apikey: secret,
    "Content-Type": "application/json",
    Prefer: "resolution=ignore-duplicates,return=minimal",
  };
  if (!secret.startsWith("sb_secret_")) headers.Authorization = "Bearer " + secret;

  try {
    const response = await fetch(new URL("/rest/v1/" + table + "?on_conflict=id", projectUrl), {
      method: "POST",
      headers,
      body: JSON.stringify({ ...record, id, ...metadata(request) }),
      signal: AbortSignal.timeout(15000),
    });
    if (response.ok) return NextResponse.json({ success: true });
    console.error("Supabase rejected submission", table, response.status);
  } catch {
    console.error("Supabase submission request failed", table);
  }
  return error("We could not save your submission. Please try again.", 502);
}
