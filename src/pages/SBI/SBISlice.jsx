import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    sbiMerchantListing : [],
    sbiFundListing : [],
    sbiPayoutListing : [],
    sbiLienListing : [],
    sbiFundViewListing: [],
    sbiLimitListing: [],
    sbiRatesListing: []
};

export const sbiSlice = createSlice ({
     name: "sbi",
     initialState,
     reducers: {
         sbiListSuccess : (state, action) => {
             state.sbiMerchantListing = action.payload;
         },
         sbiFundListSuccess : (state, action) => {
            state.sbiFundListing = action.payload;
        },
        sbiPayoutSuccess : (state, action) => {
            state.sbiPayoutListing = action.payload;
        },
        sbiLienSuccess : (state, action) => {
            state.sbiLienListing = action.payload;
        },
        sbiFundViewSuccess : (state, action) => {
            state.sbiFundViewListing = action.payload;
        },
        sbiLimitSuccess : (state, action) => {
            state.sbiLimitListing = action.payload;
        },
        sbiRatesSuccess : (state, action) => {
            state.sbiRatesListing = action.payload;
        },
     }
})

export const { sbiListSuccess,sbiFundListSuccess, sbiPayoutSuccess, sbiLienSuccess,sbiFundViewSuccess,sbiLimitSuccess, sbiRatesSuccess } = sbiSlice.actions;
export default sbiSlice.reducer;