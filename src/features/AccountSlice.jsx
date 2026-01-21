import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    bonus: [],
    tds: [],
    gst: [],
    invoice: [],
    viewInvoice: [],
    viewGst: [],
    viewTds: [],
    viewBonus: [],
    leger: [],
    viewLeger: [],
    inbox: [],
    withdraw : [],
    vectorList: []
}

export const accountSlice = createSlice({
    name: "Account",
    initialState,
    reducers: {
        bonusData: ( state, action ) => {
            state.bonus = action.payload
        },
        tdsData: ( state, action ) => {
            state.tds = action.payload
        },
        gstData: ( state, action ) => {
            state.gst = action.payload
        },
        invoiceData: ( state, action ) => {
            state.invoice = action.payload
        },
        viewInvoiceData: ( state, action ) => {
            state.viewInvoice = action.payload
        },
        viewGstData: ( state, action ) => {
            state.viewGst = action.payload
        },
        viewTTdsData: ( state, action ) => {
            state.viewTds = action.payload
        },
        viewBonusData: ( state, action ) => {
            state.viewBonuss = action.payload
        },
        LegerData: ( state, action ) => {
            state.leger = action.payload
        },
        viewLegerData: ( state, action ) => {
            state.viewLeger = action.payload
        },
        inBoxData: ( state, action ) => {
            state.inbox = action.payload
        },
        withdrawData: ( state, action ) => {
            state.withdraw = action.payload
        },
        vectorData: ( state, action ) => {
            state.vectorList = action.payload
        },
    }
})

export const { bonusData, tdsData, gstData, invoiceData, viewInvoiceData, viewGstData, viewTTdsData, viewBonusData, LegerData, viewLegerData, inBoxData, withdrawData, vectorData } = accountSlice.actions

export default accountSlice.reducer