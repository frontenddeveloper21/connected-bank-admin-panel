import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    login: [],
    permissionList:[]
}

export const loginSlice = createSlice({
    name: "Login",
    initialState,
    reducers: {
        loginData: ( state, action ) => {
            state.login = action.payload
        },
        permissionData: ( state, action ) => {
            state.permissionList = action.payload
        },
        clearLoginData: ( state, action ) => {
            state.login = []
        }
    }
})

export const { loginData, clearLoginData, permissionData } = loginSlice.actions

export default loginSlice.reducer