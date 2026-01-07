import dbConnect from "@/lib/db/dbConnect";
import BudgetItemModel from "@/lib/models/BudgetItemModel";
import { revalidatePath } from "next/cache";
import type { NextApiRequest, NextApiResponse } from "next";

interface UpdateResponse {
  msg: string;
  status: boolean;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method === "PUT") {
    const { budegetItemId, formData } = req.body;

    if (!budegetItemId || !formData) {
      return res.status(400).json({
        msg: "Bütçe kalemi ID'si ve form verisi eksik",
        status: false,
      });
    }

    try {
      await dbConnect();
      const result = await BudgetItemModel.findByIdAndUpdate(
        budegetItemId,
        formData,
        {
          new: true,
        }
      );
      if (!result) {
        return res
          .status(404)
          .json({ msg: "Bütçe kalemi bulunamadı", status: false });
      }

      revalidatePath("/");
      revalidatePath("/statistics");

      return res
        .status(200)
        .json({ msg: "Bütçe Kalemi başarıyla güncellendi", status: true });
    } catch (error) {
      console.error(`Güncelleme hatası: ${error}`);
      return res.status(500).json({
        msg: `Bütçe Kalemi güncellenemedi: ${
          error instanceof Error ? error.message : "Bilinmeyen hata"
        }`,
        status: false,
      });
    }
  }

  return res.status(405).json({ msg: "Method Not Allowed", status: false });
}
