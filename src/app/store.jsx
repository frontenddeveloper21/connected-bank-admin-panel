import { configureStore } from "@reduxjs/toolkit";
import userManagementReducer from "../features/userManageSlice";
import loginReducer from "../features/LoginSlice";
// import auditLogReducer from "../features/AuditLog";
import layoutReducer from "../features/Layout";
import accountReducer from "../features/AccountSlice";
import merchantReducer from "../pages/Merchant/MerchantSlice";
import salesReducer from "../pages/sales/SalesSlice";
import ipSecurityReducer from "../pages/IpSecurity/IpSecuritySlice";
import supportReducer from "../pages/Support/SupportSlice";
import marketingReducer from "../pages/marketing/MarketingSlice";
import auditlogReducer from "../pages/AuditLog/AuditLogSlice";
import profileReducer from "../component/header/ProfileSlice";
import userReducer from "../pages/usermanagement/UserSlice";
import sbiListReducers from "../pages/SBI/SBISlice";
import axisListReducers from "../pages/AxisConnected/AxisSlice";

const loadState = () => {
  try {
    const stored =
      sessionStorage.getItem("UserData") || localStorage.getItem("UserData");
    return stored ? JSON.parse(stored) : undefined;
  } catch (err) {
    console.error("Could not load state:", err);
    return undefined;
  }
};

const saveState = (state) => {
  try {
    const serialized = JSON.stringify(state);
    sessionStorage.setItem("UserData", serialized);
  } catch (err) {
    console.error("Could not save state:", err);
  }
};

const persistedState = loadState();

const store = configureStore({
  reducer: {
    login: loginReducer,
    userManagementData: userManagementReducer,
    layout: layoutReducer,
    account: accountReducer,
    merchant: merchantReducer,
    sales: salesReducer,
    ipSecurity: ipSecurityReducer,
    // users: usersReducer,
    support: supportReducer,
    marketing: marketingReducer,
    auditlog: auditlogReducer,
    profile: profileReducer,
    user: userReducer,
    sbiList: sbiListReducers,
    axis: axisListReducers,
  },
  preloadedState: persistedState,
  devTools: process.env.NODE_ENV !== "production",
  middleware: (defaultMiddleware) =>
    defaultMiddleware({
      immutableCheck: false,
      serializableCheck: false,
    }),
});

store.subscribe(() => {
  saveState(store.getState());
});

export default store;
