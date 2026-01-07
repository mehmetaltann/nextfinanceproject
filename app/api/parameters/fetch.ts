import dbConnect from "@/lib/db/dbConnect";
import ParameterModel from "@/lib/models/ParameterModel";
import type { NextApiRequest, NextApiResponse } from "next";
import { Parameter } from "@/lib/types/types";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    await dbConnect();
    const allItems = await ParameterModel.find({}).lean();
    const filteredAllItems: Parameter[] = JSON.parse(JSON.stringify(allItems));
    res.status(200).json(filteredAllItems);
  } catch (error) {
    console.error(`Error fetching from model`, error);
    res.status(500).json({ message: "Error fetching parameters" });
  }
}
