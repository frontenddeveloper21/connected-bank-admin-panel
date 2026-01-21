import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  moduleListing: [],
  departList: [],
  roleList: [],
  selectList:[],
  selectedList:[],
  userList:[]
};

export const newUserSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    moduleListSuccess: (state, action) => {
      state.moduleListing = action.payload;
    },
    departmentListSuccess: (state, action) => {
      state.departList = action.payload;
    },
    roleListSuccess: (state, action) => {
      state.roleList = action.payload
    },
    selectListSuccess: (state, action) => {
      state.selectList = action.payload
    },
    selectedSuccess: (state, action) => {
      state.selectedList = action.payload
    },
    userListSuccess: (state, action) => {
      state.userList = action.payload
    },
  },
});

export const { moduleListSuccess, departmentListSuccess, roleListSuccess, selectListSuccess,selectedSuccess,userListSuccess } = newUserSlice.actions;

export default newUserSlice.reducer;