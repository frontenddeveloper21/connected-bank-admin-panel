import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  usersListing: [],
  taskList: [],
  permissionList: [],
  leadList : [],
  budgetList: []
};

export const marketingSlice = createSlice({
  name: "marketing",
  initialState,
  reducers: {
    usersListSuccess: (state, action) => {
      state.usersListing = action.payload;
    },
    taskListSuccess: (state, action) => {
      state.taskList = action.payload;
    },
    leadListSuccess: (state, action) => {
      state.leadList = action.payload
    },
    budgetListSuccess: (state, action) => {
      state.budgetList = action.payload
    }
  },
});

export const { usersListSuccess, taskListSuccess, permissionListSuccess, leadListSuccess, budgetListSuccess } = marketingSlice.actions;

export default marketingSlice.reducer;