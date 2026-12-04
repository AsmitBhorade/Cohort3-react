import React from 'react'
import { useContext } from "react";
import { useNavigate } from "react-router";
import { auth } from "../context/AuthContext";
import { useForm } from "react-hook-form";

export const useAuth = () => {

    const { registeredUsers, loggedInUser, setLoggedInUser, setRegisteredUsers } =
        useContext(auth)

    let navigate = useNavigate()

    let {
    register,
    handleSubmit,
    reset,
    formState: { errors, isValid },
  } = useForm();

    //Login Logic
    let loginLogiconSubmit=(data)=>{

    }

    //Register Logic
    let registerLogiconSubmit=(newUser)=>{
        const users = Array.isArray(registeredUsers) ? registeredUsers : [];
        const alreadyExist = users.find((user)=>{
            return user.email===newUser.email
        })

        if(alreadyExist) return{success:false, message:"User already Exist"}
        
        let updatedUsers=[...users,newUser] // adding user to existing registered users arr
        setRegisteredUsers(updatedUsers)
        localStorage.setItem("registeredUsers", JSON.stringify(updatedUsers));

        setLoggedInUser(newUser)
        localStorage.setItem("loggedinUser", JSON.stringify(newUser));
        navigate("/main");
        console.log(newUser)

        reset();
        return {success: true, message:"Register successfull."}
    }

  return {
    navigate,
    register,
    handleSubmit,
    reset,
    errors,
    loginLogiconSubmit,
    registerLogiconSubmit,
    }
}

export default useAuth
