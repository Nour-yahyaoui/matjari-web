// src/app/api/[...path]/route.js
// Server-side proxy: forwards all /api/* requests to the backend.
// The browser talks only to the frontend's own domain (same-origin), so
// no CORS preflight is needed. The backend never sees a cross-origin request.

import { NextResponse } from "next/server";

const BACKEND = process.env.BACKEND_URL || "https://matjari-backend.vercel.app";

export async function GET(request, { params }) {
  const path = params.path.join("/");
  const url = `${BACKEND}/api/${path}${request.nextUrl.search}`;
  return proxy(request, url);
}

export async function POST(request, { params }) {
  const path = params.path.join("/");
  const url = `${BACKEND}/api/${path}`;
  return proxy(request, url);
}

export async function PUT(request, { params }) {
  const path = params.path.join("/");
  const url = `${BACKEND}/api/${path}`;
  return proxy(request, url);
}

export async function DELETE(request, { params }) {
  const path = params.path.join("/");
  const url = `${BACKEND}/api/${path}`;
  return proxy(request, url);
}

export async function PATCH(request, { params }) {
  const path = params.path.join("/");
  const url = `${BACKEND}/api/${path}`;
  return proxy(request, url);
}

async function proxy(request, url) {
  try {
    const headers = {
      "Content-Type": "application/json",
      Accept: "application/json",
    };
    const auth = request.headers.get("authorization");
    if (auth) headers["Authorization"] = auth;

    const hasBody = request.method !== "GET" && request.method !== "DELETE";
    const body = hasBody ? await request.json() : undefined;

    const response = await fetch(url, {
      method: request.method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });

    const data = await response.text();
    return new NextResponse(data, {
      status: response.status,
      headers: {
        "Content-Type": "application/json",
      },
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Proxy error: backend unreachable" },
      { status: 502 }
    );
  }
}
