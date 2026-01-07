// /pages/api/budget/fetch.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import dbConnect from "@/lib/db/dbConnect";
import BudgetItemModel from "@/lib/models/BudgetItemModel";
import { BudgetItem } from "@/lib/types/types";
import {
  prevSixMonthFirstDay,
  prevThreeMonthFirstDay,
  prevThreeYearFirstDay,
  prevYearFirstDay,
  thisMonthFirstDay,
} from "@/utils/helpers";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const { dateData } = req.query;

  const getQuery = (date: string) => {
    switch (date) {
      case "1":
        return { date: { $gte: thisMonthFirstDay } };
      case "2":
        return { date: { $gte: prevThreeMonthFirstDay } };
      case "3":
        return { date: { $gte: prevSixMonthFirstDay } };
      case "4":
        return { date: { $gte: prevYearFirstDay } };
      case "5":
        return { date: { $gte: prevThreeYearFirstDay } };
      case "0":
        return {};
      default:
        return {};
    }
  };

  try {
    await dbConnect();
    const query = getQuery(dateData as string);
    const allItems = await BudgetItemModel.aggregate([
      { $match: query },
      {
        $project: {
          _id: 0,
          id: "$_id",
          title: 1,
          amount: 1,
          type: 1,
          date: 1,
          categoryA: 1,
          categoryB: 1,
          description: 1,
        },
      },
      { $sort: { date: -1 } },
    ]);
    const filteredAllItems: BudgetItem[] = JSON.parse(JSON.stringify(allItems));
    res.status(200).json(filteredAllItems);
  } catch (error) {
    console.error("Error fetching from model", error);
    res.status(500).json({ message: 'Error fetching budget items' });
  }
}
