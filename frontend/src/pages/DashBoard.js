import React, { useState } from "react";
import { Row, Col, Card, Statistic, Progress, Alert, Tabs, Button } from "antd";
import {
  DollarOutlined,
  TrophyOutlined,
  LineChartOutlined,
  ExclamationCircleOutlined,
  PlayCircleOutlined,
  PauseCircleOutlined,
} from "@ant-design/icons";

import { useSocket } from "../hooks/useSocket";
import { useBotControl } from "../hooks/useBotControl";
import BalanceCard from "../components/BalanceCard";
import ProfitChart from "../components/ProfitChart";
import TradeHistory from "../components/TradeHistory";
import PerformanceChart from "../components/PerformanceChart";
import LogViewer from "../components/LogViewer";
import ErrorMonitor from "../components/ErrorMonitor";

const { TabPane } = Tabs;

const Dashboard = () => {
  const {
    balance,
    profits,
    trades,
    performance,
    logs,
    errors,
    statistics,
    connected,
  } = useSocket();

  const { botStatus, startBot, stopBot, isLoading } = useBotControl();
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <div className="dashboard">
      {/* 连接状态提示 */}
      {!connected && (
        <Alert
          message="WebSocket连接断开"
          description="正在尝试重新连接..."
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
        />
      )}

      {/* 机器人控制 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col span={24}>
          <Alert
            message={`机器人状态: ${
              botStatus === "running" ? "运行中" : "已停止"
            }`}
            type={botStatus === "running" ? "success" : "warning"}
            action={
              <Button
                size="small"
                type={botStatus === "running" ? "default" : "primary"}
                icon={
                  botStatus === "running" ? (
                    <PauseCircleOutlined />
                  ) : (
                    <PlayCircleOutlined />
                  )
                }
                loading={isLoading}
                onClick={botStatus === "running" ? stopBot : startBot}
              >
                {botStatus === "running" ? "停止" : "启动"}
              </Button>
            }
          />
        </Col>
      </Row>

      {/* 状态概览 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="总利润"
              value={statistics?.totalProfit || 0}
              precision={4}
              suffix="SOL"
              valueStyle={{ color: "#3f8600" }}
              prefix={<DollarOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="成功交易"
              value={statistics?.successfulTrades || 0}
              suffix="笔"
              prefix={<TrophyOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="成功率"
              value={statistics?.successRate || 0}
              precision={2}
              suffix="%"
              prefix={<LineChartOutlined />}
            />
            <Progress
              percent={statistics?.successRate || 0}
              size="small"
              showInfo={false}
              strokeColor={{
                "0%": "#108ee9",
                "100%": "#87d068",
              }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="错误数量"
              value={errors?.length || 0}
              suffix="个"
              valueStyle={{ color: errors?.length > 0 ? "#cf1322" : "#3f8600" }}
              prefix={<ExclamationCircleOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {/* 错误提醒 */}
      {errors && errors.length > 0 && (
        <Alert
          message={`检测到 ${errors.length} 个错误`}
          description="请查看错误监控页面了解详情"
          type="warning"
          showIcon
          closable
          style={{ marginBottom: 16 }}
        />
      )}

      {/* 主要内容区域 */}
      <Tabs activeKey={activeTab} onChange={setActiveTab}>
        <TabPane tab="概览" key="overview">
          <Row gutter={[16, 16]}>
            <Col span={12}>
              <BalanceCard balance={balance} />
            </Col>
            <Col span={12}>
              <ProfitChart profits={profits} />
            </Col>
          </Row>
          <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
            <Col span={24}>
              <TradeHistory trades={trades} />
            </Col>
          </Row>
        </TabPane>

        <TabPane tab="性能监控" key="performance">
          <PerformanceChart performance={performance} />
        </TabPane>

        <TabPane tab="实时日志" key="logs">
          <LogViewer logs={logs} />
        </TabPane>

        <TabPane tab="错误监控" key="errors">
          <ErrorMonitor errors={errors} />
        </TabPane>
      </Tabs>
    </div>
  );
};

export default Dashboard;
