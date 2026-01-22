import React, { useMemo } from "react";
import { Card } from "antd";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const ProfitChart = ({ profits }) => {
  const chartData = useMemo(() => {
    if (!profits || profits.length === 0) {
      return {
        labels: [],
        datasets: [],
      };
    }

    // 按时间排序并计算累计利润
    const sortedProfits = [...profits].sort(
      (a, b) => a.timestamp - b.timestamp
    );
    let cumulativeProfit = 0;

    const labels = sortedProfits.map((profit) =>
      new Date(profit.timestamp).toLocaleTimeString()
    );

    const data = sortedProfits.map((profit) => {
      cumulativeProfit += profit.amount;
      return cumulativeProfit;
    });

    return {
      labels,
      datasets: [
        {
          label: "累计利润 (SOL)",
          data,
          borderColor: "rgb(75, 192, 192)",
          backgroundColor: "rgba(75, 192, 192, 0.2)",
          tension: 0.1,
        },
      ],
    };
  }, [profits]);

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
      },
      title: {
        display: true,
        text: "利润趋势图",
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  };

  return (
    <Card title="利润趋势" style={{ height: "400px" }}>
      <div style={{ height: "300px" }}>
        <Line data={chartData} options={options} />
      </div>
    </Card>
  );
};

export default ProfitChart;
