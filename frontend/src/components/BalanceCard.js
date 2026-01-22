import React from "react";
import { Card, Statistic, Row, Col, Typography } from "antd";
import { WalletOutlined } from "@ant-design/icons";

const { Title } = Typography;

const BalanceCard = ({ balance }) => {
  return (
    <Card
      title={
        <span>
          <WalletOutlined style={{ marginRight: 8 }} />
          钱包余额
        </span>
      }
      style={{ height: "100%" }}
    >
      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Statistic
            title="SOL 余额"
            value={balance?.SOL || 0}
            precision={4}
            suffix="SOL"
            valueStyle={{ fontSize: "24px", fontWeight: "bold" }}
          />
        </Col>
      </Row>

      {balance?.tokens && Object.keys(balance.tokens).length > 0 && (
        <>
          <Title level={5} style={{ marginTop: 16, marginBottom: 12 }}>
            代币余额
          </Title>
          <Row gutter={[8, 8]}>
            {Object.entries(balance.tokens).map(([token, amount]) => (
              <Col span={12} key={token}>
                <Statistic
                  title={token}
                  value={amount}
                  precision={2}
                  valueStyle={{ fontSize: "14px" }}
                />
              </Col>
            ))}
          </Row>
        </>
      )}
    </Card>
  );
};

export default BalanceCard;
