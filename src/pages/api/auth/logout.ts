import type { NextApiRequest, NextApiResponse } from "next";

const BACKEND_URL =
  process.env.MY_AUDITOR_API_URL ||
  "https://my-auditor-backend.vercel.app";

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

  const token = req.cookies.my_auditor_session;

  try {
    if (token) {
      await fetch(`${BACKEND_URL}/api/auth/logout`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
    }

    res.setHeader(
      "Set-Cookie",
      "my_auditor_session=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0"
    );

    return res.status(200).json({
      success: true,
      message: "You have been signed out.",
    });
  } catch (error) {
    console.error("Logout proxy error:", error);

    return res.status(502).json({
      success: false,
      message: "Unable to complete sign-out.",
    });
  }
}