import { createSlice } from "@reduxjs/toolkit";

const counterSlice= createSlice({
    name:"Counter",
    initialState: {
        // this is a state for holding data
        count:0,
    },
    // here are actions to update the state, these only can access by UI when we export
    reducers:{
        increment: (state)=>{
            state.count++;
        },
        decrement: (state)=>{
            state.count--;
        }
    }
})

export default counterSlice.reducer; // this is entire reducer/slice, reducer = state+actions

export const {increment,decrement}=counterSlice.actions; // this is reducers, means actions