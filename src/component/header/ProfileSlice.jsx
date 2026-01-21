import { createSlice } from "@reduxjs/toolkit";


const initialState = {
    profileList: [],
  };
  
  export const profileSlice = createSlice({
    name: "profile",
    initialState,
    reducers: {
      profileListSuccess: (state, action) => {
        state.profileList = action.payload;
      },
    },
  });
  
  export const { profileListSuccess } = profileSlice.actions;
  
  export default profileSlice.reducer;