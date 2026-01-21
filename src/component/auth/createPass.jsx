import React, { useState } from 'react'
import "../../style/createPass.css"
import { useParams } from "react-router-dom";


// React icons
import { FaRegEye } from "react-icons/fa";
import { FaRegEyeSlash } from "react-icons/fa6";
import { FaExclamationCircle } from "react-icons/fa";

import logo from "../../assets/logo2.png"
import { AxiosPost } from '../../utilities/axios';
import { AppKeys } from '../../utilities/AppKeys';
import { decryptData, encryptData } from '../../utilities/crypto';


const CreatePass = () => {

    const [show, setShow] = useState(false)

    const { param1, param2 } = useParams(); 

    const toggleShow = () => {
        setShow(!show)
    }

    const [password, setPassword] = useState({
        newPassword: "",
        confirmPassword: ""
    })

    const [passwordError, setPasswordError] = useState({
        newPassword: "",
        confirmPassword: ""
    })

    const handleInput = (e) => {
        const { name, value } = e.target
        setPassword({ ...password, [name]: value })
        setPasswordError({ ...passwordError, [name]: "" })
    }

    const validateInput = () => {
        let valid = true
        const newError = {}

        if(!password.newPassword){
            valid = false;
            newError.newPassword = "Password is required"
        }else if(!/^(?=.*[a-zA-Z])(?=.*[0-9])(?=.*[!@#$%^&*(),.?":{}|<>]).+$/.test(password.newPassword)){
            valid = false
            newError.newPassword = "Invalid Password"
        }else if(password.newPassword.length < 8){
            valid = false
            newError.newPassword = "Minimum Enter 8 character is required"
        }

        if(!password.confirmPassword){
            valid = false
            newError.confirmPassword = "Confirm Password is required"
        }else if(password.newPassword !== password.confirmPassword){
            valid = false
            newError.confirmPassword = "Password don't match"
        }

        setPasswordError(newError)
        return valid 
    }

    const createPass = async(e) => {
        e.preventDefault()

        if(!validateInput()){
            return
        }

        const fullUrl = `${param1}/${param2}`;

        const data = {
            password: password.newPassword,
            url: fullUrl
        }
        console.log(data);

        const payload = {
            data: encryptData(JSON.stringify(data))
        }
        console.log(payload);

        try{
            const res = await AxiosPost(AppKeys.CREATEPASSWORD, payload)
            let decryptData = decryptData(res?.data?.data)
            console.log(decryptData);
            const userData = JSON.parse(decryptData)
            console.log(userData);
            
            
        }catch(err){
            console.log(err);
            
        }finally{}
      
    }
    
  return (
    <div>
        <div className='createPass__container flex justify-center items-center'>
            <div className='createPass__content w-2/3 flex px-10 py-20'>
                <div className='w-1/2'>
                    <img src={ logo } alt='logo__img' className='sideBar__logo' />
                    <div className='flex items-center w-full'>
                        <span className='createPass__title block'>Create Password</span>
                    </div>
                </div>
                <div className='w-1/2'>
                    <div className='relative w-full mb-3 exc__'>
                        <FaExclamationCircle className='FaExclamationCircle inline-block cursor-pointer' />
                        <span className='createDetail block p-2 absolute z-10 right-0'>Enter at least one uppercase letter, one special character, and one number.</span>
                    </div>
                    <form onSubmit={ createPass } autoComplete='off'>
                        <div className='password__signIn flex items-center px-4'>
                            <input placeholder='Enter Password' type={ show ? "text" : "password" } name='newPassword' value={password.newPassword} onChange={ handleInput } className='password__input' />
                            <span onClick={ toggleShow }> { show ? <FaRegEye className='FaRegEye' /> : <FaRegEyeSlash className='FaRegEye' /> }  </span>
                        </div>
                        { passwordError.newPassword && <span className='error__msg'> { passwordError.newPassword } </span> }
                        <div className='password__signIn flex items-center px-4 mt-5'>
                            <input placeholder='Enter Confirm Password' type={ show ? "text" : "password" } name='confirmPassword' value={password.confirmPassword} onChange={ handleInput } className='password__input' />
                            <span onClick={ toggleShow }> { show ? <FaRegEye className='FaRegEye' /> : <FaRegEyeSlash className='FaRegEye' /> }  </span>
                        </div>
                        { passwordError.confirmPassword && <span className='error__msg'> { passwordError.confirmPassword } </span> }
                        <div className='mt-10 w-full flex justify-end'>
                            <button className='popup__btn' type='submit'>Submit</button>
                        </div>                        
                    </form>
                </div>
            </div>
        </div>
    </div>
  )
}

export default CreatePass