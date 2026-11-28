"use client";

import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const PERIODS = {
  "7d": "Last 7 days",
  "30d": "Last 30 days",
  "90d": "Last 90 days",
  "1y": "Last year",
  all: "All time",
};

export function ProductStatistics({ product }) {
  const [period, setPeriod] = useState("30d");
  const transactions = Array.isArray(product?.transactions)
    ? product.transactions
    : [];

  const {
    chartData,
    totalRevenue,
    totalSales,
    averageOrderValue,
    remainingStock,
  } = useMemo(() => {
    const now = new Date();
    let startDate = new Date();

    switch (period) {
      case "7d":
        startDate.setDate(now.getDate() - 7);
        break;
      case "30d":
        startDate.setDate(now.getDate() - 30);
        break;
      case "90d":
        startDate.setDate(now.getDate() - 90);
        break;
      case "1y":
        startDate.setFullYear(now.getFullYear() - 1);
        break;
      case "all":
        startDate = new Date(0);
        break;
    }

    const filteredTransactions = (transactions || []).filter(
      (t) => new Date(t.createdAt) >= startDate && t.status !== "refunded",
    );

    // Group by date
    const groupedByDate = {};
    (filteredTransactions || []).forEach((t) => {
      const date = new Date(t.createdAt).toLocaleDateString();
      if (!groupedByDate[date]) {
        groupedByDate[date] = { date, revenue: 0, sales: 0 };
      }
      groupedByDate[date].revenue += parseFloat(t.amount) || 0;
      groupedByDate[date].sales += 1;
    });

    const chartData = Object.values(groupedByDate).sort(
      (a, b) => new Date(a.date) - new Date(b.date),
    );

    const totalRevenue = filteredTransactions.reduce(
      (sum, t) => sum + (parseFloat(t.amount) || 0),
      0,
    );
    const totalSales = filteredTransactions.length;
    const averageOrderValue = totalSales > 0 ? totalRevenue / totalSales : 0;
    const remainingStock = Math.max(0, (product?.quantity || 0) - totalSales);

    return {
      chartData,
      totalRevenue,
      totalSales,
      averageOrderValue,
      remainingStock,
    };
  }, [transactions, period, product]);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">Purchase Statistics</h3>
        <Select value={period} onValueChange={setPeriod}>
          <SelectTrigger className="w-35 h-7 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(PERIODS || {}).map(([value, label]) => (
              <SelectItem key={value} value={value} className="text-xs">
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-4 gap-2">
        <Card className="p-2">
          <CardContent className="p-0">
            <div className="text-2xs text-muted-foreground mb-1">
              Total Revenue
            </div>
            <div className="text-sm font-bold">${totalRevenue.toFixed(2)}</div>
          </CardContent>
        </Card>

        <Card className="p-2">
          <CardContent className="p-0">
            <div className="text-2xs text-muted-foreground mb-1">
              Total Sales
            </div>
            <div className="text-sm font-bold">{totalSales}</div>
          </CardContent>
        </Card>

        <Card className="p-2">
          <CardContent className="p-0">
            <div className="text-2xs text-muted-foreground mb-1">Avg Order</div>
            <div className="text-sm font-bold">
              ${averageOrderValue.toFixed(2)}
            </div>
          </CardContent>
        </Card>

        <Card className="p-2">
          <CardContent className="p-0">
            <div className="text-2xs text-muted-foreground mb-1">Stock</div>
            <div className="text-sm font-bold">{remainingStock}</div>
          </CardContent>
        </Card>
      </div>

      {chartData.length > 0 && (
        <Card className="p-2">
          <CardContent className="p-0">
            <ResponsiveContainer width="100%" height={150}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  width={30}
                />
                <Tooltip
                  contentStyle={{ fontSize: 10, padding: 4 }}
                  itemStyle={{ fontSize: 10 }}
                />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#8884d8"
                  strokeWidth={1.5}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
