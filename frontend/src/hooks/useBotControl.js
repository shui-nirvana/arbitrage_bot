import { useState, useEffect } from "react";
import { message } from "antd";
import { botApi } from "../services/api";

export const useBotControl = () => {
  const [botStatus, setBotStatus] = useState("stopped");
  const [isLoading, setIsLoading] = useState(false);

  // 获取机器人状态
  const fetchBotStatus = async () => {
    try {
      const response = await botApi.getStatus();
      setBotStatus(response.data.status);
    } catch (error) {
      console.error("获取机器人状态失败:", error);
    }
  };

  // 启动机器人
  const startBot = async () => {
    setIsLoading(true);
    try {
      await botApi.start();
      setBotStatus("running");
      message.success("机器人启动成功");
    } catch (error) {
      console.error("启动机器人失败:", error);
      message.error("启动机器人失败: " + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  // 停止机器人
  const stopBot = async () => {
    setIsLoading(true);
    try {
      await botApi.stop();
      setBotStatus("stopped");
      message.success("机器人停止成功");
    } catch (error) {
      console.error("停止机器人失败:", error);
      message.error("停止机器人失败: " + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBotStatus();

    // 定期检查状态
    const interval = setInterval(fetchBotStatus, 5000);
    return () => clearInterval(interval);
  }, []);

  return {
    botStatus,
    startBot,
    stopBot,
    isLoading,
    refreshStatus: fetchBotStatus,
  };
};
