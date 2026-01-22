import React, { useState, useEffect, useRef } from "react";
import { Card, List, Tag, Select, Button, Space, Switch } from "antd";
import { ClearOutlined, DownloadOutlined } from "@ant-design/icons";

const { Option } = Select;

const LogViewer = ({ logs }) => {
  const [filteredLogs, setFilteredLogs] = useState(logs || []);
  const [levelFilter, setLevelFilter] = useState("all");
  const [autoScroll, setAutoScroll] = useState(true);
  const listRef = useRef(null);

  useEffect(() => {
    if (levelFilter === "all") {
      setFilteredLogs(logs || []);
    } else {
      setFilteredLogs((logs || []).filter((log) => log.level === levelFilter));
    }
  }, [logs, levelFilter]);

  useEffect(() => {
    if (autoScroll && listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [filteredLogs, autoScroll]);

  const getLevelColor = (level) => {
    switch (level) {
      case "error":
        return "red";
      case "warn":
        return "orange";
      case "info":
        return "blue";
      case "debug":
        return "gray";
      default:
        return "default";
    }
  };

  const exportLogs = () => {
    const logText = filteredLogs
      .map(
        (log) =>
          `[${new Date(
            log.timestamp
          ).toISOString()}] [${log.level.toUpperCase()}] ${log.message}`
      )
      .join("\n");

    const blob = new Blob([logText], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `logs-${new Date().toISOString().split("T")[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const clearLogs = () => {
    setFilteredLogs([]);
  };

  return (
    <Card
      title="实时日志"
      extra={
        <Space>
          <Switch
            checked={autoScroll}
            onChange={setAutoScroll}
            checkedChildren="自动滚动"
            unCheckedChildren="手动滚动"
          />
          <Select
            value={levelFilter}
            onChange={setLevelFilter}
            style={{ width: 120 }}
          >
            <Option value="all">全部</Option>
            <Option value="info">信息</Option>
            <Option value="warn">警告</Option>
            <Option value="error">错误</Option>
            <Option value="debug">调试</Option>
          </Select>
          <Button icon={<DownloadOutlined />} onClick={exportLogs} size="small">
            导出
          </Button>
          <Button icon={<ClearOutlined />} onClick={clearLogs} size="small">
            清空
          </Button>
        </Space>
      }
    >
      <div
        ref={listRef}
        style={{
          height: "400px",
          overflowY: "auto",
          backgroundColor: "#001529",
          padding: "8px",
          borderRadius: "4px",
        }}
      >
        <List
          dataSource={filteredLogs}
          renderItem={(log) => (
            <List.Item style={{ border: "none", padding: "4px 0" }}>
              <div
                style={{
                  color: "#fff",
                  fontFamily: "monospace",
                  fontSize: "12px",
                }}
              >
                <Tag color={getLevelColor(log.level)} size="small">
                  {log.level.toUpperCase()}
                </Tag>
                <span style={{ color: "#888", marginRight: 8 }}>
                  {new Date(log.timestamp).toLocaleTimeString()}
                </span>
                <span>{log.message}</span>
              </div>
            </List.Item>
          )}
        />
      </div>
    </Card>
  );
};

export default LogViewer;
