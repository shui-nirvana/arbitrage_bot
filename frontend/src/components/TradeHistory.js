import React from "react";
import { Card, Table, Tag, Typography } from "antd";
import { CheckCircleOutlined, CloseCircleOutlined } from "@ant-design/icons";

const { Text } = Typography;

const TradeHistory = ({ trades }) => {
  const columns = [
    {
      title: "时间",
      dataIndex: "timestamp",
      key: "timestamp",
      width: 120,
      render: (timestamp) => new Date(timestamp).toLocaleTimeString(),
    },
    {
      title: "交易对",
      dataIndex: "pair",
      key: "pair",
      width: 120,
    },
    {
      title: "类型",
      dataIndex: "type",
      key: "type",
      width: 80,
      render: (type) => (
        <Tag color={type === "buy" ? "green" : "red"}>
          {type === "buy" ? "买入" : "卖出"}
        </Tag>
      ),
    },
    {
      title: "数量",
      dataIndex: "amount",
      key: "amount",
      width: 100,
      render: (amount) => <Text>{amount?.toFixed(4)}</Text>,
    },
    {
      title: "价格",
      dataIndex: "price",
      key: "price",
      width: 100,
      render: (price) => <Text>{price?.toFixed(6)}</Text>,
    },
    {
      title: "利润",
      dataIndex: "profit",
      key: "profit",
      width: 100,
      render: (profit) => (
        <Text
          type={profit > 0 ? "success" : profit < 0 ? "danger" : "secondary"}
        >
          {profit ? `${profit > 0 ? "+" : ""}${profit.toFixed(4)} SOL` : "-"}
        </Text>
      ),
    },
    {
      title: "状态",
      dataIndex: "status",
      key: "status",
      width: 80,
      render: (status) => (
        <Tag
          icon={
            status === "success" ? (
              <CheckCircleOutlined />
            ) : (
              <CloseCircleOutlined />
            )
          }
          color={status === "success" ? "success" : "error"}
        >
          {status === "success" ? "成功" : "失败"}
        </Tag>
      ),
    },
  ];

  return (
    <Card title="交易历史" style={{ height: "100%" }}>
      <Table
        columns={columns}
        dataSource={trades || []}
        rowKey="id"
        size="small"
        pagination={{
          pageSize: 10,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total) => `共 ${total} 条记录`,
        }}
        scroll={{ y: 300 }}
      />
    </Card>
  );
};

export default TradeHistory;
