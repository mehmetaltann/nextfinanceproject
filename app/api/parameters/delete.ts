import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db/dbConnect";
import ParameterModel from "@/lib/models/ParameterModel";
import { revalidatePath } from "next/cache";

interface DeleteResponse {
  msg: string;
  status: boolean;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const { parameterId, variant, action } = req.query;

  if (action === "content" && parameterId && variant) {
    try {
      await dbConnect();
      const result = await ParameterModel.updateOne(
        { variant },
        { $pull: { content: { _id: parameterId } } }
      );
      if (!result) {
        return res
          .status(400)
          .json({ msg: `Parametre bulunamadı`, status: false });
      }
      revalidatePath("/parameters");
      return res
        .status(200)
        .json({ msg: `Parametre başarıyla silindi`, status: true });
    } catch (error) {
      console.error(`Silme hatası: ${error}`);
      return res.status(500).json({
        msg: `Parametre silinemedi: ${
          error instanceof Error ? error.message : error
        }`,
        status: false,
      });
    }
  }

  if (action === "full" && parameterId) {
    try {
      await dbConnect();
      const result = await ParameterModel.findByIdAndDelete(parameterId);
      if (!result) {
        return res
          .status(400)
          .json({ msg: `Parametre bulunamadı`, status: false });
      }
      revalidatePath("/parameters");
      return res
        .status(200)
        .json({ msg: `Parametre başarıyla silindi`, status: true });
    } catch (error) {
      console.error(`Silme hatası: ${error}`);
      return res.status(500).json({
        msg: `Parametre silinemedi: ${
          error instanceof Error ? error.message : error
        }`,
        status: false,
      });
    }
  }

  return res.status(400).json({ msg: "Geçersiz işlem türü", status: false });
}
