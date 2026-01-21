import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  axisMerchantList: [], // fixed small naming typo
  axisBeneList:[],
  axisTransList :[],
  axisUsersList: [],
  axisModuleList:[]
};

const axisSlice = createSlice({
  name: "axis",
  initialState,
  reducers: {
    axisMerchantListSuccess: (state, action) => {
      state.axisMerchantList = action.payload;
    },
    axisUsersListSuccess: (state, action) => {
      state.axisUsersList = action.payload;
    },
    axisBeneListSuccess: (state, action) => {
      state.axisBeneList = action.payload;
    },
    axisTransListSuccess: (state, action) => {
      state.axisTransList = action.payload;
    },
    axisModuleSuccess: (state, action) => {
      state.axisModuleList = action.payload;
    },
  },
});

export const { axisMerchantListSuccess,axisModuleSuccess, axisUsersListSuccess, axisBeneListSuccess, axisTransListSuccess } = axisSlice.actions;
export default axisSlice.reducer;
