import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  usersListing: [],
  ticketListing: [],
  taskListing: [],
};

export const supportSlice = createSlice({
  name: "support",
  initialState,
  reducers: {
    usersListSuccess: (state, action) => {
      state.usersListing = action.payload;
    },
    ticketListSuccess: (state, action) => {
      state.ticketListing = action.payload;
    },
    taskListSuccess: (state, action) => {
      state.taskListing = action.payload;
    },
  },
});

export const { usersListSuccess, ticketListSuccess, taskListSuccess } = supportSlice.actions;

export default supportSlice.reducer;
