import type { NextApiRequest, NextApiResponse } from "next";

const BACKEND_URL =
  process.env.MY_AUDITOR_API_URL ||
  "https://my-auditor-backend.vercel.app";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "GET") {
    res.setHeader("Allow", ["GET"]);

    return res.status(405).json({
      success: false,
      message: "Method not allowed.",
    });
  }

  const token = req.cookies.my_auditor_session;

  if (!token) {
    return res.status(401).json({
      success: false,
      authenticated: false,
      message: "You are not signed in.",
    });
  }

  try {
    const response = await fetch(`${BACKEND_URL}/api/auth/me`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      if (response.status === 401) {
        res.setHeader(
          "Set-Cookie",
          "my_auditor_session=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0"
        );
      }

      return res.status(response.status).json({
        success: false,
        authenticated: false,
        message: data.message || "Session validation failed.",
      });
    }

    return res.status(200).json({
      success: true,
      authenticated: true,
      user: data.user,
      businesses: Array.isArray(data.businesses)
        ? data.businesses
        : [],
      hasBusiness: Boolean(data.hasBusiness),
    });
  } catch (error) {
    console.error("Session check error:", error);

    return res.status(502).json({
      success: false,
      message: "Unable to verify your session.",
    });
  }
}