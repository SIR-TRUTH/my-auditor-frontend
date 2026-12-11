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
      message: "Method not allowed.",
    });
  }

  const token = req.cookies.my_auditor_session;

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Your session has expired. Please sign in again.",
    });
  }

  try {
    const response = await fetch(
      `${BACKEND_URL}/api/businesses/register`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(req.body),
      }
    );

    const data = await response.json();

    return res.status(response.status).json(data);
  } catch (error) {
    console.error("Business registration proxy error:", error);

    return res.status(502).json({
      success: false,
      message: "Unable to connect to the business registration service.",
    });
  }
}