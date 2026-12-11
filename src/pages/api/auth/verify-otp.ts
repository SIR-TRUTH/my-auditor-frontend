import type { NextApiRequest, NextApiResponse } from "next";

const BACKEND_URL =
  process.env.MY_AUDITOR_API_URL ||
  "https://my-auditor-backend.vercel.app";

const COOKIE_NAME = "my_auditor_session";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({
      success: false,
      message: "Method not allowed",
    });
  }

  try {
    const response = await fetch(
      `${BACKEND_URL}/api/auth/verify-otp`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(req.body),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json(data);
    }

    if (!data.token || !data.expiresAt) {
      return res.status(502).json({
        success: false,
        message: "The authentication service returned an invalid session.",
      });
    }

    const expiresAt = new Date(data.expiresAt);
    const maxAge = Math.max(
      0,
      Math.floor((expiresAt.getTime() - Date.now()) / 1000)
    );

    res.setHeader(
      "Set-Cookie",
      `${COOKIE_NAME}=${encodeURIComponent(data.token)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${maxAge}${
        process.env.NODE_ENV === "production" ? "; Secure" : ""
      }`
    );

    return res.status(200).json({
      success: true,
      message: data.message || "Email verified successfully.",
      user: data.user,
    });
  } catch (error) {
    console.error("OTP verification proxy error:", error);

    return res.status(502).json({
      success: false,
      message: "Unable to connect to the authentication service.",
    });
  }
}