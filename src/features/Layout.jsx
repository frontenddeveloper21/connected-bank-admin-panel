import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    headerShow: JSON.parse(localStorage.getItem("headerShow")) ?? true
}

export const layoutSlice = createSlice({
    name: "layout",
    initialState,
    reducers: {
        toggleHeader: ( state, action ) => {
            state.headerShow = !state.headerShow
            localStorage.setItem("headerShow", JSON.stringify(state.headerShow))
        }
    }
})

export const { toggleHeader } = layoutSlice.actions

export default layoutSlice.reducer