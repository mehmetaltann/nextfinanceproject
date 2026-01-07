import dbConnect from "@/lib/db/dbConnect";
import bcrypt from "bcryptjs";
import UserModel from "@/lib/models/UserModel";
import type { NextApiRequest, NextApiResponse } from "next";

interface InsertResponse {
  msg: string;
  status: boolean;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method === "POST") {
    const { isim, email, password } = req.body;
    if (!isim || !email || !password) {
      return res
        .status(400)
        .json({ msg: "Tüm alanları doldurun", status: false });
    }

    try {
      await dbConnect();
      const existingUser = await UserModel.findOne({ email }).select("_id");
      if (existingUser) {
        return res
          .status(400)
          .json({ msg: "Bu kullanıcı zaten kayıtlıdır", status: false });
      }
      const hashedPassword = await bcrypt.hash(password, 10);
      const userData = { isim, email, password: hashedPassword };
      await UserModel.create(userData);
      return res
        .status(201)
        .json({ msg: "Kullanıcı başarıyla kaydedildi", status: true });
    } catch (error) {
      console.error(`Kullanıcı eklenemedi: ${error}`);
      return res.status(500).json({
        msg: `Kullanıcı eklenemedi: ${
          error instanceof Error ? error.message : "Bilinmeyen hata"
        }`,
        status: false,
      });
    }
  }
  return res.status(405).json({ msg: "Method Not Allowed", status: false });
}
