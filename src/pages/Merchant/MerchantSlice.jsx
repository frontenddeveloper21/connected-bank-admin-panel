import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  statusListing: [],
  kycInfo: [],
  accountManagerList: [],
  rejectReasonList: [],
  legalityList: []
};

export const merchantSlice = createSlice({
  name: "merchant",
  initialState,
  reducers: {
    merchantListingSuccess: (state, action) => {
      state.statusListing = action.payload;
    },
    viewKycInfo: (state, action) => {
      state.kycInfo = action.payload;
    },
    updateAccountManagerList: (state, action) => {
      state.accountManagerList = action.payload;
    },
    rejectReasonSuccess: (state, action) => {
      state.rejectReasonList = action.payload;
    },
    legalityListSuccess: (state, action) => {
      state.legalityList = action.payload;
    },
  },
});

export const { merchantListingSuccess, viewKycInfo, updateAccountManagerList, rejectReasonSuccess, legalityListSuccess } =
  merchantSlice.actions;

export default merchantSlice.reducer;
