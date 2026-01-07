import type { NextApiRequest, NextApiResponse } from 'next';
import dbConnect from "@/lib/db/dbConnect";
import ParameterModel from "@/lib/models/ParameterModel";
import { revalidatePath } from "next/cache";

interface InsertResponse {
  msg: string;
  status: boolean;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method === "POST") {
    const { variant, formData } = req.body;

    if (!variant || !formData) {
      return res.status(400).json({ msg: "Gerekli alanlar eksik", status: false });
    }

    try {
      await dbConnect();
      await ParameterModel.updateOne(
        { variant },
        { $push: { content: formData } },
        { upsert: true }
      );
      revalidatePath("/parameters");
      return res.status(201).json({ msg: "Parametre başarıyla eklendi", status: true });
    } catch (error) {
      return res.status(500).json({
        msg: `Parametre eklenemedi: ${error instanceof Error ? error.message : "Bilinmeyen hata"}`,
        status: false,
      });
    }
  }
  return res.status(405).json({ msg: "Method Not Allowed", status: false });
}
