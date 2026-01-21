import React, { useEffect, useState } from 'react'
import "../../style/style.css"

import { useDispatch, useSelector } from 'react-redux';

import { IoCloseSharp, IoSearch } from "react-icons/io5";
import { FaRegUser } from "react-icons/fa";
import { IoMdLogOut } from "react-icons/io";
import { GoDotFill } from "react-icons/go";
import { IoNotificationsOutline } from "react-icons/io5";
import { LuUserRound } from "react-icons/lu";
import { TfiAlignJustify } from "react-icons/tfi";


import { useNavigate } from 'react-router-dom';
import { AxiosPost, fetchProfile, logoutApi, updateProfilePass } from '../../utilities/axios';
import { AppKeys } from '../../utilities/AppKeys';
import { TbCurrencyRupee } from 'react-icons/tb';
import { ToastError, ToastSuccess } from '../../utilities/toast';
import { profileListSuccess } from './ProfileSlice';


const Header = ({ sidebarToggle, setSidebarToggle}) => {

    const navigate = useNavigate()
    const dispatch = useDispatch()
    const token = useSelector((state) => state.login?.login?.Token);
    const email = useSelector((state) => state.login?.login?.UserDetails?.email);
    const first_name = useSelector((state) => state.login?.login?.UserDetails?.first_name);
    const last_name = useSelector((state) => state.login?.login?.UserDetails?.last_name);
    const userId = useSelector((state) => state.login?.login?.user_id);
    const roleId = useSelector((state) => state.login?.login?.Role_id);
    const [popup, setPopup] = useState(false)
    const [name1, setName1] = useState('');
    const [name2, setName2] = useState('');
    const [email1, setEmail1] = useState('');
    const [profilePopup, setProfilePopup] = useState(false)
    const [formData, setFormData] = useState({
      title: '',
      description: '',
      assignedTo: null,
      due_date: null
    });
    const [password, setPassword] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });
    const handlePopup = () => {
        setPopup(!popup)
    }

    const handleProfilePopup = () => {
        setProfilePopup(!profilePopup)
    }

    // const { first_name, last_name } = useSelector((state) => state?.login?.login?.)

    const headerShow = useSelector((state) => state?.layout?.headerShow)
    const tournaments = [
        { id: 1, name: "IPL Mega Contest", members: 120 },
        { id: 2, name: "World Cup League", members: 95 },
        { id: 3, name: "Champions Trophy", members: 80 },
        { id: 4, name: "Champions Trophy", members: 80 },
        { id: 5, name: "Champions Trophy", members: 80 },
        { id: 6, name: "Champions Trophy", members: 80 },
        { id: 7, name: "Champions Trophy", members: 80 },
        { id: 8, name: "Champions Trophy", members: 80 },
        { id: 9, name: "Champions Trophy", members: 80 },
    ];
    //  const logout = async () => {
    //     try {
    //       const res = await AxiosPost(AppKeys.LOGOUT, {});
    //       if (res?.data?.statuscode === 200) {
    //         navigate("/auth/sign-in");
    //       }
    //     } catch (err) {
    //       console.error(err);
    //     }
    //   };

      const logout = async(e) => {
        e.preventDefault()
        
        try{
          const res = await logoutApi({},token, navigate)
          console.log(res);
          if(Array.isArray(res) && res.length > 0 &&  res[0]?.status === "200"){
            // dispatch(logoutSuccess())
            navigate("/auth/sign-in")
            ToastSuccess(res[0]?.Msg)
          }
          
        }catch(error){
          console.log(error);
        }
      }

       useEffect(() => {
      if (token && roleId) {
        fetchProfileList({ token, roleId });
      }
    }, [token, roleId]);
  
  const fetchProfileList = async ({ token, roleId}) => {
      try {
        const response = await fetchProfile(
          {
            role_id: roleId,
          },
          token,
          navigate
        );
  
        if (response && Array.isArray(response)) {
          dispatch(profileListSuccess(response));
          const profileData = response[0]; 
          setName1(profileData.name || "");
          setName2(profileData.username || "");
          setEmail1(profileData.email || "");
          console.log('profile data', response);
        } else {
          dispatch(profileListSuccess([]));
        }
      } catch (error) {
        dispatch(profileListSuccess([]));
        console.error(error);
      }
    };

      const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPassword(prevState => ({
      ...prevState,
      [name]: value
    }));
  };

    const handleUpdatePassword = async () => {

    try {
      const updatedPassword = {
        role_id: roleId,
        user_id: userId,
        current_password: password.currentPassword,
        update_password: password.newPassword,
      };

      const response = await updateProfilePass(updatedPassword, token, navigate);

      if (response[1]?.Status === '200') {
        ToastSuccess("Password Updated Successfully");
        setPassword({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
      } else if (response[1]?.Status === '401') {
        ToastError("User current password not matched");
      }
    } catch (error) {
      console.error('Error updating password:', error);
      alert('Failed to update password');
    }
  };
    
    return (
        <div className='w-full'>

        {headerShow && (
            <div className='header__container flex items-center justify-between px-4 sm:px-10'>
                <div>
                    <span className='block header__title'>Hello! { first_name } { last_name } </span>
                    <span className='block header__email'>{email}</span>
                </div>
                {/* <div className='search__container px-4 hidden md:flex items-center'>
                    <input type='type' placeholder='Search here...' />
                    <span className='header__searchIcon'> <IoSearch /> </span>
                </div> */}
                <div className='flex items-center gap-x-5'>
                    {/* <div className='cursor-pointer' onClick={() => handleProfilePopup()}>
                        <span className='block header__icon'> <LuUserRound /> </span>
                    </div>
                    <div  onClick={() => handlePopup()} className='header__notiContainer cursor-pointer'>
                        <span className='header__notiIcon'> <GoDotFill /> </span>
                        <div><span className='block header__icon'> <IoNotificationsOutline /> </span></div>
                    </div> */}
                    <div className='cursor-pointer bg-red-500 p-1 rounded-md' onClick={logout}>
                       <IoMdLogOut className=' text-white text-xl' />
                    </div>
                    <span className='menubar_icon block lg:hidden'>
                        <TfiAlignJustify
                            className='cursor-pointer' 
                            onClick={() => setSidebarToggle(!sidebarToggle)} 
                        />
                    </span>
                </div>
            </div>
        )}

<div className={`addNew__invoiceContainer fixed overflow-auto flex justify-end ${popup ? "open" : ""}`}>
  <div className='addNew__invoiceContent py-5 px-7 w-full sm:w-1/2 md:w-1/3 bg-white shadow-lg'>
    <div className='flex items-center w-full border-b pb-4'>
      <span className='add__departName text-xl font-semibold'>Tournament List</span>
      <div className='close__container flex items-center justify-center ml-auto cursor-pointer' onClick={handlePopup}>
        <IoCloseSharp className='close__icon text-xl' />
      </div>
    </div>

    <div className='tournament__list mt-6 space-y-4'>
      {tournaments?.length > 0 ? (
        tournaments.map((tournament) => (
          <div key={tournament.id} className='flex justify-between border border-[#0A84FF] p-4 rounded-lg shadow-sm'>
            <div>
              <h3 className='text-md font-semibold text-[#000]'>{tournament.name}</h3>
              {/* <p className='text-sm text-[#FF6700]'>ID: {tournament.id}</p> */}
            </div>
            <div className='text-right'>
              <p className='text-sm text-gray-600'>Members Joined</p>
              <span className='text-lg font-bold text-[#0A84FF]'>{tournament.members}</span>
            </div>
          </div>
        ))
      ) : (
        <p className='text-center text-gray-500'>No tournaments available.</p>
      )}
    </div>
  </div>
</div>

<div className={`popup__container ${profilePopup ? "open" : "" } flex justify-center`}>
            <div className='popup__content w-3/5 lg:w-2/4 px-5 py-7'>
                <div className='flex items-center'>
                    <span className='add__departName block pb-5'>Profile</span>
                    <div className='close__container grid place-content-center ml-auto cursor-pointer' onClick={ handleProfilePopup }>
                        <span> <IoCloseSharp className='close__icon' /> </span>
                    </div>
                </div>
                <div className='flex flex-col gap-y-3' >
                     <div>
              <span className='input__label mb-2 block'>Name</span>
              <input
                className='popup__input px-4'
                placeholder='Enter Title'
                value={name1}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </div>

              <div>
              <span className='input__label mb-2 block'>User Name</span>
              <input
                className='popup__input px-4'
                placeholder='Enter Title'
                value={name2}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </div>
                <div>
              <span className='input__label mb-2 block'>Email</span>
              <input
                className='popup__input px-4'
                placeholder='Enter Title'
                value={email1}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </div>
            <form onSubmit={(e) => { e.preventDefault(); handleUpdatePassword();}}>
              <div><span className='add__departName block py-3'>Update Password</span></div>
             <div>
              <span className='input__label mb-2 block'>Current Password</span>
              <input
                className='popup__input px-4'
                placeholder='Enter Current Password'
                value={password.currentPassword}
                onChange={handlePasswordChange}
                name='currentPassword'
              />
            </div>
             <div>
              <span className='input__label mb-2 block'>New Password</span>
              <input
                className='popup__input px-4'
                placeholder='Enter New Password'
                value={password.newPassword}
                onChange={handlePasswordChange}
                name='newPassword'
              />
            </div>
             <div>
              <span className='input__label mb-2 block'>Confirm Password</span>
              <input
                className='popup__input px-4'
                placeholder='Enter Confirm Password'
                name='confirmPassword'
                value={password.confirmPassword}
                onChange={handlePasswordChange}
              />
            </div>
             <div className='mt-10'>
                        <button type="submit" className='submit__btn w-full h-12'>Submit</button>
                    </div>
            </form>
                </div>

          
            </div>
        </div>
        
        </div>
    )
}

export default Header