import dbConnect from "@/lib/db/dbConnect";
import BudgetItemModel from "@/lib/models/BudgetItemModel";
import type { NextApiRequest, NextApiResponse } from "next";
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
    const formData = req.body;

    if (!formData || !Array.isArray(formData)) {
      return res.status(400).json({
        msg: "Geçerli bütçe kalemleri verisi gönderin",
        status: false,
      });
    }

    try {
      await dbConnect();
      await BudgetItemModel.insertMany(formData);
      revalidatePath("/");
      revalidatePath("/statistics");
      return res
        .status(201)
        .json({ msg: "Bütçe kalemleri başarıyla eklendi", status: true });
    } catch (error) {
      return res.status(500).json({
        msg: `Bütçe kalemleri eklenemedi: ${
          error instanceof Error ? error.message : "Bilinmeyen hata"
        }`,
        status: false,
      });
    }
  }
  return res.status(405).json({ msg: "Method Not Allowed", status: false });
}
