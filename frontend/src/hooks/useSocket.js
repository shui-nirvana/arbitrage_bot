import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
} from "react";
import io from "socket.io-client";

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const [data, setData] = useState({
    balance: null,
    profits: [],
    trades: [],
    performance: null,
    logs: [],
    errors: [],
    statistics: null,
  });

  const [connected, setConnected] = useState(false);
  const socketRef = useRef(null);

  useEffect(() => {
    // 连接Socket.IO服务器
    socketRef.current = io("http://localhost:3001", {
      transports: ["websocket", "polling"],
    });

    socketRef.current.on("connect", () => {
      console.log("Socket连接成功");
      setConnected(true);
    });

    socketRef.current.on("disconnect", () => {
      console.log("Socket连接断开");
      setConnected(false);
    });

    socketRef.current.on("connect_error", (error) => {
      console.error("Socket连接错误:", error);
      setConnected(false);
    });

    // 监听初始数据
    socketRef.current.on("initialData", (initialData) => {
      console.log("收到初始数据:", initialData);
      setData(initialData);
    });

    // 监听实时更新
    socketRef.current.on("balanceUpdate", (balance) => {
      setData((prev) => ({ ...prev, balance }));
    });

    socketRef.current.on("profitUpdate", (profit) => {
      setData((prev) => ({
        ...prev,
        profits: [profit, ...prev.profits].slice(0, 1000),
      }));
    });

    socketRef.current.on("tradeUpdate", (trade) => {
      setData((prev) => ({
        ...prev,
        trades: [trade, ...prev.trades].slice(0, 500),
      }));
    });

    socketRef.current.on("performanceUpdate", (performance) => {
      setData((prev) => ({ ...prev, performance }));
    });

    socketRef.current.on("logUpdate", (log) => {
      setData((prev) => ({
        ...prev,
        logs: [log, ...prev.logs].slice(0, 1000),
      }));
    });

    socketRef.current.on("errorUpdate", (error) => {
      setData((prev) => ({
        ...prev,
        errors: [error, ...prev.errors].slice(0, 200),
      }));
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, []);

  const value = {
    ...data,
    connected,
    socket: socketRef.current,
  };

  return (
    <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error("useSocket must be used within a SocketProvider");
  }
  return context;
};
