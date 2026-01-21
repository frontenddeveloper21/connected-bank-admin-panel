import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    departmentList: [],
    moduleList: [],
    permissionList: [],
    roleList: [],
    updateRoleList: [],
    userList: []
}

export const userManagementSlice = createSlice({
    name: "usermanage",
    initialState,
    reducers: {
        departmentData: ( state, action ) => {
            state.departmentList = action.payload
        },
        clearDepartmentData: ( state, action ) => {
            state.departmentList = []
        },
        moduleData: ( state, action ) => {
            state.moduleList = action.payload
        },
        clearModuleData: ( state, action ) => {
            state.moduleList = []
        },
        permissionData: ( state, action ) => {
            state.permissionList = action.payload
        },
        clearPermissionData: ( state, action ) => {
            state.permissionList = []
        },
        roleListData: ( state, action ) => {
            state.roleList = action.payload
        },
        clearRoleListData: ( state, action ) => {
            state.roleList = []
        },
        updateRoleData: ( state, action ) => {
            state.updateRoleList = action.payload
        },
        clearUpdateRoleData: ( state, action ) => {
            state.updateRoleList = []
        },
        userListData: ( state, action ) => {
            state.userList = action.payload
        },
        clearUserListData: ( state, action ) => {
            state.userList = []
        },
    }
})

export const { departmentData, clearDepartmentData, moduleData, clearModuleData, permissionData, clearPermissionData, roleListData, clearRoleListData, updateRoleData, clearUpdateRoleData, userListData, clearUserListData } = userManagementSlice.actions

export default userManagementSlice.reducer