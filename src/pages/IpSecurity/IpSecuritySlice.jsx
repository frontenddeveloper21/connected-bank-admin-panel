import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  blackListIpListing: [],
  payoutIpListing: [],
  jioIpListing: []
};

export const IpSecuritySlice = createSlice({
  name: "merchant",
  initialState,
  reducers: {
    blackListIpSuccess: (state, action) => {
      state.blackListIpListing = action.payload;
    },
    payoutIpSuccess: (state, action) => {
      state.payoutIpListing = action.payload;
    },
    jioIpListSuccess : (state, action) => {
      state.jioIpListing = action.payload;
    },
  },
});

export const { blackListIpSuccess, payoutIpSuccess, jioIpListSuccess } = IpSecuritySlice.actions;

export default IpSecuritySlice.reducer;
