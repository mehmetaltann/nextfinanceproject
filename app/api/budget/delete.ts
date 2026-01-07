import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db/dbConnect";
import BudgetItemModel from "@/lib/models/BudgetItemModel";
import { revalidatePath } from "next/cache";

interface DeleteResponse {
  msg: string;
  status: boolean;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const { budgetItemId } = req.query;

  if (!budgetItemId) {
    return res
      .status(400)
      .json({ msg: "Bütçe Kalemi ID'si gereklidir", status: false });
  }

  try {
    await dbConnect();
    const result = await BudgetItemModel.findByIdAndDelete(budgetItemId);
    if (!result) {
      return res
        .status(400)
        .json({ msg: `Bütçe Kalemi bulunamadı`, status: false });
    }
    revalidatePath("/");
    revalidatePath("/statistics");
    return res
      .status(200)
      .json({ msg: `Bütçe Kalemi başarıyla silindi`, status: true });
  } catch (error) {
    console.error(`Silme hatası: ${error}`);
    return res.status(500).json({
      msg: `Bütçe Kalemi silinemedi: ${
        error instanceof Error ? error.message : error
      }`,
      status: false,
    });
  }
}
