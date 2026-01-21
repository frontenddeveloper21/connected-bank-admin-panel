import { createSlice } from "@reduxjs/toolkit";


const initialState = {
    auditLogList: [],
  };
  
  export const auditLogSlice = createSlice({
    name: "auditLog",
    initialState,
    reducers: {
      auditLogSuccess: (state, action) => {
        state.auditLogList = action.payload;
      },
    },
  });
  
  export const { auditLogSuccess } = auditLogSlice.actions;
  
  export default auditLogSlice.reducer;