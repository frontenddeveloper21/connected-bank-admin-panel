import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    salesList: [],
    executiveList : [],
    managerList: [],
    LastMonthList: [],
    ThisMonthList: [],
    todayList: [],
    dashboardList : []
}

export const salesSlice = createSlice({
    name: "sales",
    initialState,
    reducers: {
        salesListData: ( state, action ) => {
            state.salesList = action.payload
        },
        ExecutiveListData: ( state, action ) => {
            state.executiveList = action.payload
        },
        ManagerListData: ( state, action ) => {
            state.managerList = action.payload
        },
        LastMonthListData: ( state, action ) => {
            state.LastMonthList = action.payload
        },
        ThisMonthListData: ( state, action ) => {
            state.ThisMonthList = action.payload
        },
         TodayListData: ( state, action ) => {
            state.todayList = action.payload
        },
         ListData: ( state, action ) => {
            state.todayList = action.payload
        },
        DashboardListData: ( state, action ) => {
            state.dashboardList = action.payload
        },
    }
})

export const { salesListData, ExecutiveListData, ManagerListData, LastMonthListData, ThisMonthListData, TodayListData, DashboardListData } = salesSlice.actions

export default salesSlice.reducer